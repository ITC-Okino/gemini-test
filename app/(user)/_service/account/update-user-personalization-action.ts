"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { convertYesNoUnsetToBoolean } from "@/core/lib/utils/boolean";
import { convertYmdToString } from "@/core/lib/utils/string";
import { db } from "@/db";
import { userAccounts, userChildren, userPersonalizations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  UpdateUserPersonalizationModel,
  type UpdateUserPersonalizationModelType,
} from "./models";

const actionName = "updateUserPersonalizationAction";

// 戻り値の型
type UpdateUserPersonalizationReturnDataType = {
  id: string;
};

/**
 * [概要]
 * 利用者のパーソナライズ情報を更新する
 */
export async function updateUserPersonalizationAction(props: {
  data: UpdateUserPersonalizationModelType;
}): Promise<
  | { ok: true; data?: UpdateUserPersonalizationReturnDataType }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    const user = await checkCurrentUser();
    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = parse(UpdateUserPersonalizationModel, props.data);

    // ユーザーアカウントの取得
    const [userAccount] = await db
      .select({
        id: userAccounts.id,
        cancelScheduledDate: userAccounts.cancelScheduledDate,
      })
      .from(userAccounts)
      .where(eq(userAccounts.userId, user.id));

    if (!userAccount) {
      throw new Error("User account not found");
    }

    // 退会予定の利用者の場合はエラーを返却
    if (userAccount.cancelScheduledDate) {
      throw new Error("退会予定の利用者のため編集できません");
    }

    // 興味のあるジャンルのデータを整形
    const userInterestedGenreData: string | undefined =
      parsed.interestedGenres === undefined
        ? undefined
        : Object.keys(parsed.interestedGenres ?? {})
            .filter((key) => parsed.interestedGenres?.[key])
            .join(",");

    // 結婚しているかのデータを整形
    const marriedData = convertYesNoUnsetToBoolean(parsed.married);

    // 子供の有無のデータを整形
    const hasChildrenData = convertYesNoUnsetToBoolean(parsed.hasChildren);

    // 子供の情報データ整形
    const userChildrenData: Omit<
      typeof userChildren.$inferInsert,
      "id" | "userPersonalizationId"
    >[] = [];
    // 入力された子供の情報のみを整形
    if (parsed.userChildren) {
      for (const child of parsed.userChildren) {
        if (child.dateOfBirth.year === "" && child.gender === null) {
          continue;
        }
        userChildrenData.push({
          // 生年月日がフォームでは個々の項目になっているので単一の文字列に連結する
          dateOfBirth:
            child.dateOfBirth.year === ""
              ? ""
              : convertYmdToString({
                  year: Number(child.dateOfBirth.year),
                  month: Number(child.dateOfBirth.month),
                  day: Number(child.dateOfBirth.day),
                }),
          gender: child.gender ?? null,
        });
      }
    }

    // トランザクション開始
    const result = await db.transaction(async (tx) => {
      // 子供情報以外の更新の場合はパーソナライゼーションのupdate実行
      if (parsed.userChildren === undefined) {
        // 更新対象のフィールドを動的に構築
        const updateFields: Partial<typeof userPersonalizations.$inferInsert> =
          {};

        // 各フィールドが明示的に更新される場合のみ設定
        if (parsed.providerArea !== undefined) {
          updateFields.providerArea = parsed.providerArea;
        }
        if (parsed.interestedGenres !== undefined) {
          updateFields.interestedGenres = userInterestedGenreData;
        }
        if (parsed.married !== undefined) {
          updateFields.married = marriedData;
        }
        if (parsed.hasChildren !== undefined) {
          updateFields.hasChildren = hasChildrenData;
        }

        // 更新
        const [personalization] = await tx
          .update(userPersonalizations)
          .set(updateFields)
          .where(eq(userPersonalizations.id, parsed.id))
          .returning({ id: userPersonalizations.id });

        if (parsed.hasChildren !== "YES") {
          await tx
            .delete(userChildren)
            .where(eq(userChildren.userPersonalizationId, parsed.id));
        }
        return personalization;
      }

      // 子供情報の更新の場合は既に登録済みの子供情報のdeleteを実行
      if (parsed.userChildren) {
        await tx
          .delete(userChildren)
          .where(eq(userChildren.userPersonalizationId, parsed.id));
        // リクエストに子供情報がある場合はinsertを実行
        if (userChildrenData.length > 0) {
          await tx.insert(userChildren).values(
            userChildrenData.map((child) => ({
              ...child,
              userPersonalizationId: parsed.id,
            })),
          );
        }
      }
      return { id: parsed.id };
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });
    return { ok: true, data: result };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

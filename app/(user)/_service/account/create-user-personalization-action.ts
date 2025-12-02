"use server";

import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { convertYesNoUnsetToBoolean } from "@/core/lib/utils/boolean";
import { convertYmdToString } from "@/core/lib/utils/string";
import { db, userChildren, userPersonalizations } from "@/db";
import { parse } from "valibot";
import { checkUserWithAccount } from "../provider/check-user-with-account.ts";
import {
  CreateUserPersonalizationModel,
  type CreateUserPersonalizationModelType,
} from "./models";

const actionName = "createUserPersonalizationAction";

// 戻り値の型
type CreateUserPersonalizationReturnDataType = {
  id: string;
};

/**
 * [概要]
 * 利用者のパーソナライズ情報を新規登録する
 */
export async function createUserPersonalizationAction(props: {
  data: CreateUserPersonalizationModelType;
}): Promise<
  | { ok: true; data?: CreateUserPersonalizationReturnDataType }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    const user = await checkUserWithAccount();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = parse(CreateUserPersonalizationModel, props.data);

    // 興味のあるジャンルのデータを整形
    const userInterestedGenreData = Object.entries(
      parsed.interestedGenres ?? {},
    )
      .filter(([_, value]) => value)
      .map(([key]) => key);

    // 子供の生年月日のデータを整形
    const userChildrenData = (parsed.userChildren ?? []).map((child) => ({
      dateOfBirth:
        child.dateOfBirth.year === ""
          ? ""
          : convertYmdToString({
              year: Number(child.dateOfBirth.year),
              month: Number(child.dateOfBirth.month),
              day: Number(child.dateOfBirth.day),
            }),
      gender: child.gender ?? null,
    }));

    // 子供の情報が空かどうか判別
    const isChildrenEmpty =
      parsed.userChildren &&
      (parsed.userChildren.length === 0 ||
        parsed.userChildren.every(
          (v) => v.dateOfBirth?.year === "" && v.gender === null,
        ));

    // 新規追加
    const result = await db.transaction(async (tx) => {
      const [personalization] = await tx
        .insert(userPersonalizations)
        .values({
          userAccountId: user.userAccount.id,
          providerArea: parsed.providerArea,
          married: convertYesNoUnsetToBoolean(parsed.married),
          hasChildren: convertYesNoUnsetToBoolean(parsed.hasChildren),
          interestedGenres: userInterestedGenreData.join(","),
        })
        .returning({ id: userPersonalizations.id });

      // 子供がいるを選択しているかつ、子供の情報が入力されている場合
      if (
        parsed.hasChildren === "YES" &&
        !isChildrenEmpty &&
        userChildrenData.length > 0
      )
        await tx.insert(userChildren).values(
          userChildrenData.map((child) => ({
            ...child,
            userPersonalizationId: personalization.id,
          })),
        );

      return personalization;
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

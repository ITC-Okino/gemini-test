"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { upsertUser } from "@/core/lib/auth/user/upsert";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { isSuperUser } from "@/core/lib/role/utils";
import { type TransactionType, db, providerMembers, users } from "@/db";
import { eq, getTableColumns } from "drizzle-orm";
import { parseAsync } from "valibot";
import {
  UpdateProviderMemberModel,
  type UpdateProviderMemberModelType,
} from "./models";

const actionName = "updateProviderMemberAction";

// 戻り値の型
type UpdateProviderMemberReturnDataType = {
  id: string;
};

/**
 * [概要]
 * 自治体メンバーを更新する
 */
export async function updateProviderMemberAction(props: {
  data: UpdateProviderMemberModelType;
}): Promise<
  | { ok: true; data?: UpdateProviderMemberReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // 自身のユーザーIDと更新対象のユーザーIDが一致しない場合のみ権限チェック
    const isMeProviderMember = user.providerMember?.id === props.data.id;
    if (!isMeProviderMember) {
      // ユーザーの権限チェック（運営会社の管理者 or 自治体の管理者のみ）
      checkUserAccess("provider", {
        role: "ADMIN",
        user,
      });
    }

    // 自分自身のステータス更新をスーパーユーザー以外が行おうとした場合、エラーを吐く
    if (isMeProviderMember && props.data.role && !isSuperUser(user)) {
      const title = "自身の権限を変更することはできません。";
      logServerActionError({
        actionName,
        error: new Error(title),
      });
      return {
        ok: false,
        cause: {
          title,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    // modelのバリデーション
    const parsed = await parseAsync(UpdateProviderMemberModel, props.data);

    // 現在の更新対象のユーザー情報
    const currentProviderMember = await db
      .select({
        ...getTableColumns(providerMembers),
        user: {
          email: users.email,
          id: users.id,
        },
      })
      .from(providerMembers)
      .innerJoin(users, eq(providerMembers.userId, users.id))
      .where(eq(providerMembers.id, parsed.id))
      .get();

    if (!currentProviderMember) {
      throw new Error("Provider user not found");
    }

    // 現在の更新対象のユーザーのメールアドレス
    const currentUserEmail = currentProviderMember.user.email;
    const updatedUserEmail = parsed.user?.email;

    // Provider User の情報を更新する関数
    const updateProviderMember = (userId?: string, tx?: TransactionType) =>
      (tx || db)
        .update(providerMembers)
        .set({
          name: parsed.name,
          nameKana: parsed.nameKana,
          role: parsed.role,
          ...(userId ? { userId } : {}),
        })
        .where(eq(providerMembers.id, parsed.id))
        .returning({ id: providerMembers.id })
        .get();

    // この後の条件分岐で updateProviderMember の戻り値が代入される
    let updated: UpdateProviderMemberReturnDataType;

    // メールアドレスが変更になっているかどうか
    if (
      currentUserEmail &&
      updatedUserEmail &&
      currentUserEmail !== updatedUserEmail
    ) {
      updated = await db.transaction(async (tx) => {
        // 新規ユーザーを作成または既存ユーザーを取得
        const newUser = await upsertUser({ email: updatedUserEmail, tx });

        // ProviderMember の情報を更新し返却
        return updateProviderMember(newUser.id, tx);
      });
    } else {
      // ProviderMember の情報を更新（メードアドレスを変更しないため、userId は渡さない）
      updated = await updateProviderMember();
    }

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: updated,
    });
    return { ok: true, data: updated };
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
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

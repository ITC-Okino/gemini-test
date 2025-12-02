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
import { type TransactionType, db, merchantMembers, users } from "@/db";
import { and, eq } from "drizzle-orm";
import { parseAsync } from "valibot";
import { checkMerchantMutationAccess } from "../../../../_service/get-merchant-access";
import {
  UpdateMerchantMemberModel,
  type UpdateMerchantMemberModelType,
} from "./models";

const actionName = "updateMerchantMemberAction";

// 戻り値の型
type UpdateMerchantReturnDataType = {
  id: string;
};

/**
 * [概要]
 * 加盟店のメンバーを更新する
 */
export async function updateMerchantMemberAction(props: {
  data: UpdateMerchantMemberModelType;
}): Promise<
  | { ok: true; data: UpdateMerchantReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();
    const merchantId = props.data.merchantId;

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // アクセス権のチェック
    checkMerchantMutationAccess({
      type: "edit",
      user,
      merchantId,
    });

    // modelのバリデーション
    const parsed = await parseAsync(UpdateMerchantMemberModel, props.data);

    // 現在の更新対象の加盟店ユーザー情報
    const [currentMerchantMember] = await db
      .select({
        id: merchantMembers.id,
        email: users.email,
        userId: merchantMembers.userId,
      })
      .from(merchantMembers)
      .innerJoin(users, eq(merchantMembers.userId, users.id))
      .where(
        and(
          eq(merchantMembers.id, parsed.id),
          eq(merchantMembers.merchantId, merchantId),
        ),
      );

    if (!currentMerchantMember) {
      throw new Error("Merchant user not found");
    }

    // 現在の更新対象のユーザーのメールアドレス
    const currentUserEmail = currentMerchantMember.email;
    const updatedUserEmail = parsed.user?.email;

    // MerchantMember の情報を更新する関数
    const updateMerchantMember = (userId?: string, tx?: TransactionType) =>
      (tx || db)
        .update(merchantMembers)
        .set({
          name: parsed.name,
          nameKana: parsed.nameKana,
          ...(userId ? { userId } : {}),
        })
        .where(
          and(
            eq(merchantMembers.id, parsed.id),
            eq(merchantMembers.merchantId, merchantId),
          ),
        )
        .returning({ id: merchantMembers.id })
        .get();

    // この後の条件分岐で updateMerchantMember の戻り値が代入される
    let updated: UpdateMerchantReturnDataType;

    // メールアドレスが変更になっているかどうか
    if (
      currentUserEmail &&
      updatedUserEmail &&
      currentUserEmail !== updatedUserEmail
    ) {
      // トランザクションで更新
      updated = await db.transaction(async (tx) => {
        // 新規ユーザーを作成または既存ユーザーを取得
        const newUser = await upsertUser({ email: updatedUserEmail, tx });

        // MerchantUser の情報を更新し返却
        return updateMerchantMember(newUser.id, tx);
      });
    } else {
      // MerchantMember の情報を更新（メードアドレスを変更しないため、userId は渡さない）
      updated = await updateMerchantMember();
    }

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
          title: "想定外のエラーが発生しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

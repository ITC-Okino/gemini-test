import { DateTime } from "@/core/lib/date";
import { db, userAccounts, userChildren, userPersonalizations } from "@/db";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { and, eq, lt } from "drizzle-orm";

/**
 * 退会予定日が過ぎたアカウントを削除する
 */
export async function cancelUserAccount() {
  // 退会予定日が過ぎたアカウントを取得
  const accountsToCancel = await db
    .select()
    .from(userAccounts)
    .where(
      and(
        eq(userAccounts.status, ActiveStatusEnum.ACTIVE),
        lt(
          userAccounts.cancelScheduledDate,
          DateTime.now().toFormat("yyyy-MM-dd"),
        ),
      ),
    );

  // 各アカウントを処理
  for (const account of accountsToCancel) {
    // トランザクションを開始
    await db.transaction(async (tx) => {
      // ユーザーのパーソナライズ情報と子供情報を取得
      const [userPersonalization] = await tx
        .select()
        .from(userPersonalizations)
        .where(eq(userPersonalizations.userAccountId, account.id));

      if (userPersonalization) {
        // 関連する子供情報を先に削除
        await tx
          .delete(userChildren)
          .where(
            eq(userChildren.userPersonalizationId, userPersonalization.id),
          );

        // パーソナライズ情報を削除
        await tx
          .delete(userPersonalizations)
          .where(eq(userPersonalizations.userAccountId, account.id));
      }

      // ユーザーアカウントを更新 - 個人情報をnullにしてステータスを非アクティブに設定
      await tx
        .update(userAccounts)
        .set({
          status: ActiveStatusEnum.INACTIVE,
          userId: null,
          name: "",
          kana: "",
          zip: "",
          prefecture: "",
          city: "",
          address1: "",
          tel: "",
          dateOfBirth: null,
          gender: null,
          changeToEmail: null,
        })
        .where(eq(userAccounts.id, account.id));
    });
  }
}

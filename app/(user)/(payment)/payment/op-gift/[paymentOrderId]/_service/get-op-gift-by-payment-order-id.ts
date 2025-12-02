"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { db, payments, pointRewardOPGift } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { and, eq } from "drizzle-orm";

/**
 * OPギフト情報の型
 */
export type OPGiftInfo = {
  id: string;
  giftCode: string;
  expiresAt: Date;
  expirationLabel: string;
};

/**
 * paymentOrderIdからOPギフト情報を取得
 *
 * @param paymentOrderId - 決済注文ID（公開用ID）
 * @returns OPギフト情報。存在しない場合やアクセス権限がない場合はnull
 *
 * @remarks
 * - セキュリティ：checkCurrentUser()で認証チェック + 認証済みユーザーの決済のみアクセス可能
 * - paymentOrderIdを使用することで、内部IDの露出を防ぐ
 * - 有効期限チェックはpage.tsx側で実施（期限切れ表示のため）
 * - このサービスは有効期限に関わらず情報を返す
 */
export async function getOPGiftByPaymentOrderId(
  paymentOrderId: string,
): Promise<OPGiftInfo | null> {
  // ユーザーの認証チェック
  const user = await checkCurrentUser();

  if (!user.userAccount) {
    return null;
  }

  // OPギフト情報を取得
  const result = await db
    .select({
      opGift: {
        id: pointRewardOPGift.id,
        giftCode: pointRewardOPGift.giftCode,
        expiresAt: pointRewardOPGift.expiresAt,
        expirationLabel: pointRewardOPGift.expirationLabel,
      },
    })
    .from(payments)
    .innerJoin(
      pointRewardOPGift,
      eq(payments.pointRewardOPGiftId, pointRewardOPGift.id),
    )
    .where(
      and(
        eq(payments.paymentOrderId, paymentOrderId),
        eq(payments.userAccountId, user.userAccount.id),
        eq(payments.status, PaymentStatusEnum.SUCCESS),
        eq(payments.type, PaymentTypeEnum.POINT_REWARD),
      ),
    )
    .limit(1)
    .get();

  return result?.opGift ?? null;
}

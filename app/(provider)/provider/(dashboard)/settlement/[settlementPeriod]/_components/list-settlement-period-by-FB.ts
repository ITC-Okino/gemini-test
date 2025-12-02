"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { bankAccounts, db, merchants } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import { and, eq, gt } from "drizzle-orm";

type Props = {
  from: string;
  to: string;
};

/**
 * 全銀フォーマットダウンロードのための加盟店別締め精算データのリスト取得関数
 */
export async function listSettlementPeriodByFB({ from, to }: Props) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  // 締め精算データを取得
  const result = await db
    .select({
      id: paymentPeriodicMerchantSettlements.id,
      settlementType: paymentPeriodicMerchantSettlements.settlementType,
      settlementAmount: paymentPeriodicMerchantSettlements.settlementAmount,
      merchant: {
        id: merchants.id,
        name: merchants.name,
      },
      bankAccount: {
        bankCode: bankAccounts.bankCode,
        branchCode: bankAccounts.branchCode,
        accountType: bankAccounts.accountType,
        accountNumber: bankAccounts.accountNumber,
        accountName: bankAccounts.accountName,
      },
    })
    .from(paymentPeriodicMerchantSettlements)
    .innerJoin(
      merchants,
      eq(paymentPeriodicMerchantSettlements.merchantId, merchants.id),
    )
    .innerJoin(bankAccounts, eq(merchants.bankAccountId, bankAccounts.id))
    .where(
      and(
        // 精算対象期間
        eq(paymentPeriodicMerchantSettlements.settlementPeriodFrom, from),
        eq(paymentPeriodicMerchantSettlements.settlementPeriodTo, to),

        // 精算金額が1円以上
        gt(paymentPeriodicMerchantSettlements.settlementAmount, 0),
      ),
    );

  // 支払いデータと引き落としデータを分割
  const paymentPeriodSettlements = result.filter(
    (item) => item.settlementType === "PAYMENT",
  );
  const withdrawalPeriodSettlements = result.filter(
    (item) => item.settlementType === "BILLING",
  );

  return {
    paymentPeriodSettlements,
    withdrawalPeriodSettlements,
  };
}

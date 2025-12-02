import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchantStores, merchants } from "@/db";
import { paymentPeriodicMerchantStoreSettlements } from "@/db/schema/payment-settlement";
import { and, desc, eq, like, or } from "drizzle-orm";

type Props = {
  from: string;
  to: string;
  filter?: {
    search?: string;
  };
  merchantId?: string; // ログインユーザーが加盟店の場合は指定
};

// list-payment-period-merchant-store-settlement

/**
 * 精算データを取得する（店舗別）
 */
export async function listPaymentPeriodMerchantStoreSettlements({
  from,
  to,
  filter = {},
  merchantId,
}: Props) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック
  if (merchantId) {
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });
  } else {
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });
  }

  return await db
    .select({
      id: paymentPeriodicMerchantStoreSettlements.id,
      merchantStore: {
        id: merchantStores.id,
        name: merchantStores.name,
      },
      merchant: {
        id: merchants.id,
        name: merchants.name,
      },
    })
    .from(paymentPeriodicMerchantStoreSettlements)
    .innerJoin(merchants, eq(merchantStores.merchantId, merchants.id))
    .innerJoin(
      merchantStores,
      eq(
        paymentPeriodicMerchantStoreSettlements.merchantStoreId,
        merchantStores.id,
      ),
    )
    .where(
      and(
        // 精算対象期間
        eq(paymentPeriodicMerchantStoreSettlements.settlementPeriodFrom, from),
        eq(paymentPeriodicMerchantStoreSettlements.settlementPeriodTo, to),

        // キーワード検索
        filter.search
          ? or(
              // 加盟店名
              like(merchants.name, `%${filter.search}%`),
              // 加盟店ID
              like(merchants.id, `%${filter.search}%`),
              // 店舗名
              like(merchantStores.name, `%${filter.search}%`),
            )
          : undefined,

        // 加盟店の場合は対象加盟店の店舗別締め精算データのみ取得
        merchantId ? eq(merchants.id, merchantId) : undefined,
      ),
    )
    .orderBy(
      desc(paymentPeriodicMerchantStoreSettlements.settlementPeriodFrom),
    );
}

export type listPaymentPeriodMerchantStoreSettlementsType = Awaited<
  ReturnType<typeof listPaymentPeriodMerchantStoreSettlements>
>;

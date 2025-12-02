/** 初期データの投入 */

import { randNumber } from "@ngneat/falso";
import { eq } from "drizzle-orm";
import { db, pointRewards, userAccounts } from ".";
import { PointRewardCategoryEnum } from "./schema/point.enum";
import { seedContentsRelatedData } from "./seed/contents";
import { seedMerchantCouponRelatedData } from "./seed/coupon";
import { seedMerchantRelatedData } from "./seed/merchant";
import { seedOPGiftCardRelatedData } from "./seed/opGiftCard";
import { seedPaymentRelatedData } from "./seed/payment";
import { seedPointEventRelatedData } from "./seed/pointEvent";
import {
  seedExchangeOPGiftPointReward,
  seedPointRewardRelatedData,
} from "./seed/pointReward";
import { seedProviderRelatedData } from "./seed/provider";
import { seedSettlementRelatedData } from "./seed/settlement";
import { seedUserAccountRelatedData } from "./seed/userAccount";

console.log("🌱 Seed start.");

export function generateNumber(digits: number) {
  return BigInt(
    randNumber({
      min: 10 ** (digits - 1),
      max: 10 ** digits - 1,
    }),
  ).toString();
}

async function seed() {
  // 自治体関連
  await seedProviderRelatedData();

  // 加盟店・店舗関連
  const { merchantList, merchantStoreList } = await seedMerchantRelatedData();
  const merchant = merchantList[0];
  const merchantStore = merchantStoreList[0];

  // 利用者関連
  const userAccountList = await seedUserAccountRelatedData();
  const userAccount = userAccountList[0];

  // 決済関連
  await seedPaymentRelatedData({
    merchant,
    merchantStore,
    userAccount,
  });

  // ポイントイベントの作成
  await seedPointEventRelatedData({ userAccountId: userAccount.id });

  // ポイント交換商品の作成
  await seedPointRewardRelatedData({ userAccountId: userAccount.id });

  // OPギフトコード在庫の作成
  await seedOPGiftCardRelatedData();

  // OPギフトのポイント交換（pointRewardOPGiftCardStocksの作成後に実行）
  const opGiftRewardList = await db
    .select({
      id: pointRewards.id,
      category: pointRewards.category,
      applicationStatus: pointRewards.applicationStatus,
      requiredPoint: pointRewards.requiredPoint,
    })
    .from(pointRewards)
    .where(eq(pointRewards.category, PointRewardCategoryEnum.OP_GIFT));

  if (opGiftRewardList.length > 0) {
    const userAccountData = await db
      .select({ id: userAccounts.id, name: userAccounts.name })
      .from(userAccounts)
      .where(eq(userAccounts.id, userAccount.id))
      .get();

    if (userAccountData?.name) {
      await seedExchangeOPGiftPointReward({
        userAccount: {
          id: userAccountData.id,
          name: userAccountData.name,
        },
        pointRewardList: opGiftRewardList,
      });
    }
  }

  // コンテンツ関連データの作成
  await seedContentsRelatedData();

  // クーポン関連データの作成
  await seedMerchantCouponRelatedData();

  // 精算関連データの作成
  await seedSettlementRelatedData();
}

seed()
  .then(() => console.log("🍀 Seed success."))
  .catch((e) => {
    console.log("🚨 Seed failed.");
    throw e;
  });

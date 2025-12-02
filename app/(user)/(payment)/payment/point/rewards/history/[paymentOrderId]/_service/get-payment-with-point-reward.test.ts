import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestPointRewardDonation } from "@/tests/generators/generate-test-point-reward-donation";
import { generateTestPointRewardShipment } from "@/tests/generators/generate-test-point-reward-shipment";
import { generateTestPointRewardUsage } from "@/tests/generators/generate-test-point-reward-usage";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  type GetPaymentWithPointRewardType,
  getPaymentWithPointReward,
} from "./get-payment-with-point-reward";

describe("getPaymentWithPointReward", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の部門を作成
  const testProviderDivision = await generateTestProviderDivision();

  // テスト用のポイント交換特典を作成
  const testPointCouponReward = await generateTestPointReward({
    category: PointRewardCategoryEnum.COUPON,
    merchantId: testMerchant.id,
    providerDivisionId: testProviderDivision.id,
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("ポイント交換履歴の決済情報を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用のポイント交換特典の配送情報を作成
    const testPointRewardShipment = await generateTestPointRewardShipment();

    // テスト用のポイント交換特典の利用情報を作成
    const testPointRewardUsage = await generateTestPointRewardUsage({
      pointRewardId: testPointCouponReward.id,
    });

    // テスト用のポイント交換特典の寄付情報を作成
    const testPointRewardDonation = await generateTestPointRewardDonation();

    // テスト用の決済番号を作成
    const testPaymentOrderId = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // テスト用のポイント交換特典の利用情報を作成
    const testPointPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrderId.id,
      pointRewardId: testPointCouponReward.id,
      pointRewardShipmentId: testPointRewardShipment.id,
      pointRewardUsageId: testPointRewardUsage.id,
      pointRewardDonationId: testPointRewardDonation.id,
    });

    if (!testPointPayment.paymentOrderId) {
      throw new Error("決済情報が存在しません。");
    }

    // ポイント交換履歴の決済情報を取得
    const result = await getPaymentWithPointReward(
      testPointPayment.paymentOrderId,
    );

    expect(result).toMatchObject<GetPaymentWithPointRewardType>({
      id: testPointPayment.id,
      price: testPointPayment.price,
      tranAt: testPointPayment.tranAt,
      paymentOrderId: testPaymentOrderId.id,
      reward: {
        id: testPointCouponReward.id,
        name: testPointCouponReward.name,
        description: testPointCouponReward.description,
        notice: testPointCouponReward.notice,
        image: testPointCouponReward.image,
        category: testPointCouponReward.category,
        validUntil: testPointCouponReward.validUntil,
        createdByMerchantId: testPointCouponReward.createdByMerchantId,
        merchantStoreId: testPointCouponReward.merchantStoreId,
      },
      merchant: {
        name: testMerchant.name,
      },
      store: null,
      providerDivision: {
        name: testProviderDivision.name,
      },
      rewardShipment: {
        id: testPointRewardShipment.id,
        count: testPointRewardShipment.count,
        shipped: testPointRewardShipment.shipped,
        name: testPointRewardShipment.name,
        zip: testPointRewardShipment.zip,
        prefecture: testPointRewardShipment.prefecture,
        city: testPointRewardShipment.city,
        address1: testPointRewardShipment.address1,
      },
      rewardUsage: {
        id: testPointRewardUsage.id,
        used: testPointRewardUsage.used,
        usedAt: testPointRewardUsage.usedAt,
        merchantStoreName: testPointRewardUsage.merchantStoreName,
      },
      rewardDonation: {
        id: testPointRewardDonation.id,
        count: testPointRewardDonation.count,
      },
      rewardOPGift: null,
    });
  });

  it("決済情報が存在しない場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    await expect(
      getPaymentWithPointReward("non-existent-payment-id"),
    ).rejects.toThrow("決済情報が存在しません。");
  });
});

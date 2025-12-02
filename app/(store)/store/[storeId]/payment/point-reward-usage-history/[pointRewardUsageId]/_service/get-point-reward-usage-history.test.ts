import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantMember } from "@/tests/generators/generate-test-merchant-member";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestMerchantStoreMember } from "@/tests/generators/generate-test-merchant-store-member";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestPointRewardUsage } from "@/tests/generators/generate-test-point-reward-usage";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import mockGetCurrentUser from "@/tests/mocks/mock-get-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  type GetPointRewardUsageHistoryReturnType,
  getPointRewardUsageHistory,
} from "./get-point-reward-usage-history";

describe("getPointRewardUsageHistory", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の店舗を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗担当者を作成
  const testUser = await generateTestUser();
  const testMerchantStoreMember = await generateTestMerchantStoreMember({
    userId: testUser.id,
    merchantStoreId: testMerchantStore.id,
  });

  // テスト用のポイント交換商品を作成
  const testPointReward = await generateTestPointReward({
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
    category: PointRewardCategoryEnum.COUPON,
  });

  // テスト用のポイント交換商品利用履歴を作成
  const testPointRewardUsage = await generateTestPointRewardUsage({
    pointRewardId: testPointReward.id,
    used: true,
  });

  // テスト用のポイント交換決済を作成
  const testPointRewardPaymentOrder = await generateTestPaymentOrder({
    userAccountId: testUserWithAccount.userAccount.id,
  });
  const testPointRewardPayment = await generateTestPayment({
    type: PaymentTypeEnum.POINT_REWARD,
    status: PaymentStatusEnum.SUCCESS,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
    pointRewardUsageId: testPointRewardUsage.id,
    price: 1000,
    pointRewardId: testPointReward.id,
    paymentOrderId: testPointRewardPaymentOrder.id,
  });

  // テスト用のポイント交換商品利用決済を作成
  const testPointRewardUsagePaymentOrder = await generateTestPaymentOrder({
    userAccountId: testUserWithAccount.userAccount.id,
  });
  await generateTestPayment({
    type: PaymentTypeEnum.POINT_REWARD_USE,
    status: PaymentStatusEnum.SUCCESS,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testMerchantStore.id,
    pointRewardUsageId: testPointRewardUsage.id,
    paymentOrderId: testPointRewardUsagePaymentOrder.id,
    pointRewardId: testPointReward.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("店舗担当者が自店舗のポイント交換商品利用履歴を正常に取得できること", async () => {
    mockGetCurrentUser({
      ...testUser,
      merchantStoreMembers: [
        {
          id: testMerchantStoreMember.id,
          name: testMerchantStoreMember.name,
          status: testMerchantStoreMember.status,
          merchantStore: testMerchantStore,
        },
      ],
    });

    const result = await getPointRewardUsageHistory({
      storeId: testMerchantStore.id,
      pointRewardUsageId: testPointRewardUsage.id,
    });

    expect(result).toMatchObject<GetPointRewardUsageHistoryReturnType>({
      name: testPointRewardUsage.name,
      usedAt: testPointRewardUsage.usedAt,
      payment: {
        price: testPointRewardPayment.price,
        paymentOrderId: testPointRewardPayment.paymentOrderId,
      },
    });
  });

  it("ポイント交換商品利用履歴が存在しない場合、エラーがスローされること", async () => {
    mockGetCurrentUser({
      ...testUser,
      merchantStoreMembers: [
        {
          id: testMerchantStoreMember.id,
          name: testMerchantStoreMember.name,
          status: testMerchantStoreMember.status,
          merchantStore: testMerchantStore,
        },
      ],
    });

    await expect(
      getPointRewardUsageHistory({
        storeId: testMerchantStore.id,
        pointRewardUsageId: "non-existent-point-reward-usage-id",
      }),
    ).rejects.toThrow("ポイント交換商品利用履歴が見つかりません");
  });

  it("店舗と関連のある加盟店メンバーであれば、ポイント交換商品利用履歴を取得できること", async () => {
    const testUser2 = await generateTestUser();
    const testMerchantMember = await generateTestMerchantMember({
      userId: testUser2.id,
      merchantId: testMerchant.id,
    });

    mockGetCurrentUser({
      ...testUser2,
      merchantMember: {
        id: testMerchantMember.id,
        name: testMerchantMember.name,
        status: testMerchantMember.status,
        merchant: testMerchant,
      },
    });

    const result = await getPointRewardUsageHistory({
      storeId: testMerchantStore.id,
      pointRewardUsageId: testPointRewardUsage.id,
    });

    expect(result).toMatchObject<GetPointRewardUsageHistoryReturnType>({
      name: testPointRewardUsage.name,
      usedAt: testPointRewardUsage.usedAt,
      payment: {
        price: testPointRewardPayment.price,
        paymentOrderId: testPointRewardPayment.paymentOrderId,
      },
    });
  });

  it("店舗担当者が他店舗のポイント交換商品利用履歴を取得しようとした場合、エラーがスローされること", async () => {
    mockGetCurrentUser({
      ...testUserWithAccount,
      merchantStoreMembers: [
        {
          id: testMerchantStoreMember.id,
          name: testMerchantStoreMember.name,
          status: testMerchantStoreMember.status,
          merchantStore: testMerchantStore,
        },
      ],
    });

    const anotherMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    await expect(
      getPointRewardUsageHistory({
        storeId: anotherMerchantStore.id,
        pointRewardUsageId: testPointRewardUsage.id,
      }),
    ).rejects.toThrow();
  });
});

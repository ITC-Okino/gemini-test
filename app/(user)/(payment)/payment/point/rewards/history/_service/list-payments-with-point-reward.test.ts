import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { siteConfig } from "@/app/_config/site-config";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import {
  generateTestPaymentOrder,
  generateTestPaymentOrders,
} from "@/tests/generators/generate-test-payment-order";
import {
  generateTestPointReward,
  generateTestPointRewards,
} from "@/tests/generators/generate-test-point-reward";
import {
  generateTestPointRewardUsage,
  generateTestPointRewardUsages,
} from "@/tests/generators/generate-test-point-reward-usage";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  type ListPaymentsWithPointRewardType,
  listPaymentsWithPointReward,
} from "./list-payments-with-point-reward";

describe("listPaymentsWithPointReward", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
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

  it("ポイント交換履歴一覧を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用の決済番号を作成
    const testPaymentOrderId = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // ポイント交換
    await generateTestPointRewardUsage({
      pointRewardId: testPointCouponReward.id,
    });

    // テスト用のポイント交換特典の決済情報を作成
    const testPointPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrderId.id,
      pointRewardId: testPointCouponReward.id,
    });

    // ポイント交換履歴一覧を取得
    const result = await listPaymentsWithPointReward();

    // ポイント交換履歴一覧にテスト用の決済情報が含まれていることを確認
    expect(result).toContainEqual<ListPaymentsWithPointRewardType[number]>({
      id: testPointPayment.id,
      type: PaymentTypeEnum.POINT_REWARD,
      tranAt: testPointPayment.tranAt,
      paymentOrderId: testPaymentOrderId.id,
      reward: {
        id: testPointCouponReward.id,
        name: testPointCouponReward.name,
        image: testPointCouponReward.image,
        category: testPointCouponReward.category,
        validUntil: testPointCouponReward.validUntil,
        createdByMerchantId: testPointCouponReward.createdByMerchantId,
      },
      merchant: {
        name: testMerchant.name,
      },
      store: null,
      providerDivision: {
        name: testProviderDivision.name,
      },
      pointRewardUsage: null,
    });
  });

  it("ポイント交換以外の決済情報は取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // ポスト用の決済番号を作成
    const testPaymentOrderId = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // ポイント交換以外の決済情報を作成
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_EVENT,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrderId.id,
      pointRewardId: testPointCouponReward.id,
    });

    // ポイント交換履歴一覧を取得
    const result = await listPaymentsWithPointReward();

    // 全ての決済情報がポイント交換の決済情報であることを確認
    expect(
      result.every((payment) => payment.type === PaymentTypeEnum.POINT_REWARD),
    ).toBe(true);
  });

  it("失敗した決済情報は取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用の決済番号を作成
    const testPaymentOrderId = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // 失敗した決済情報を作成
    const failedPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.FAILED,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrderId.id,
      pointRewardId: testPointCouponReward.id,
    });

    // ポイント交換履歴一覧を取得
    const result = await listPaymentsWithPointReward();

    // 失敗した決済情報が含まれていないことを確認
    const resultIds = result.map((payment) => payment.id);
    expect(resultIds.includes(failedPayment.id)).toBe(false);
  });

  it("決済番号がない決済情報は取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // ポイント交換特典がない決済情報を作成
    const testPayment = await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      pointRewardId: testPointCouponReward.id,
    });

    // ポイント交換履歴一覧を取得
    const result = await listPaymentsWithPointReward();

    // 決済番号がない決済情報が取得されないことを確認
    const resultIds = result.map((payment) => payment.id);
    expect(resultIds.includes(testPayment.id)).toBe(false);
  });

  it("キーワード検索が正常に動作すること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // テスト用の決済番号を作成
    const testPaymentOrderId = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // ポイント交換
    await generateTestPointRewardUsage({
      pointRewardId: testPointCouponReward.id,
    });

    // テスト用のポイント交換特典の決済情報を作成
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrderId.id,
      pointRewardId: testPointCouponReward.id,
    });

    // 発行元（自治体名+部門名）で検索
    const result = await listPaymentsWithPointReward({
      filter: {
        search: `${siteConfig.provider.name} ${testProviderDivision.name}`,
      },
    });

    // 結果のポイント交換履歴の数が1件以上であること
    expect(result.length).toBeGreaterThan(0);

    // 結果のポイント交換履歴は、storeがnullかつcreatedByMerchantIdがnullであるかつ、providerDivisionが一致すること
    expect(
      result.every(
        (payment) =>
          payment.store === null &&
          payment.reward.createdByMerchantId === null &&
          payment.providerDivision?.name === testProviderDivision.name,
      ),
    ).toBe(true);
  });

  it("並び替えが正常に動作すること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const pointRewards = await generateTestPointRewards(3, (index) => ({
      category: "COUPON",
      requiredPoint: (index + 1) * 100,
      merchantId: testMerchant.id,
      providerDivisionId: testProviderDivision.id,
    }));

    // テスト用の決済番号を作成
    const testPaymentOrderIds = await generateTestPaymentOrders(3, () => ({
      userAccountId: testUserWithAccount.userAccount.id,
    }));

    // ポイント交換
    await generateTestPointRewardUsages(3, (index) => ({
      pointRewardId: pointRewards[index].id,
    }));

    // テスト用のポイント交換特典の決済情報を作成
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrderIds[0].id,
      pointRewardId: pointRewards[0].id,
    });

    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrderIds[2].id,
      pointRewardId: pointRewards[1].id,
    });

    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrderIds[1].id,
      pointRewardId: pointRewards[2].id,
    });

    // ポイントが少ない順で並び替え
    const result = await listPaymentsWithPointReward({
      filter: {
        sort: "points-low",
      },
    });

    // 結果のポイント交換履歴の数が2件以上であること
    expect(result.length).toBeGreaterThanOrEqual(2);

    // 作成したテストデータのポイント特典が含まれていることを確認
    const testRewardIds = [
      pointRewards[0].id,
      pointRewards[1].id,
      pointRewards[2].id,
    ];
    const resultRewardIds = result
      .filter((payment) => testRewardIds.includes(payment.reward.id))
      .map((payment) => payment.reward.id);

    // ポイントが少ない順で並んでいることを確認
    const lowPointIndex = resultRewardIds.indexOf(pointRewards[0].id);
    const middlePointIndex = resultRewardIds.indexOf(pointRewards[1].id);
    const highPointIndex = resultRewardIds.indexOf(pointRewards[2].id);
    expect(lowPointIndex).toBeLessThan(highPointIndex);
    expect(lowPointIndex).toBeLessThan(middlePointIndex);
  });
});

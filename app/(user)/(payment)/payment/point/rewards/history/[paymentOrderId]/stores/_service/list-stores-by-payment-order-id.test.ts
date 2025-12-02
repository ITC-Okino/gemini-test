import {
  ActiveStatusEnum,
  PaymentStatusEnum,
  PaymentTypeEnum,
} from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import {
  generateTestMerchantStore,
  generateTestMerchantStores,
} from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  type ListStoresByPaymentOrderIdReturnType,
  listStoresByPaymentOrderId,
} from "./list-stores-by-payment-order-id";

describe("listStoresByPaymentOrderId", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant({
    status: ActiveStatusEnum.ACTIVE,
  });

  // テスト用の部門を作成
  const testProviderDivision = await generateTestProviderDivision();

  // テスト用の店舗を作成
  const testMerchantStores = await generateTestMerchantStores(3, () => ({
    merchantId: testMerchant.id,
    status: ActiveStatusEnum.ACTIVE,
    published: true,
  }));

  // テスト用のポイント交換特典を作成
  const testPointReward = await generateTestPointReward({
    category: PointRewardCategoryEnum.COUPON,
    merchantId: testMerchant.id,
    providerDivisionId: testProviderDivision.id,
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("決済IDから加盟店に紐づく店舗一覧を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    // テスト用の決済番号を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // テスト用の決済情報を作成
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrder.id,
      pointRewardId: testPointReward.id,
    });

    // 店舗一覧を取得
    const result = await listStoresByPaymentOrderId({
      paymentOrderId: testPaymentOrder.id,
    });

    // 3件の店舗が取得されることを確認
    expect(result).toHaveLength(3);

    // 店舗一覧にテスト用の店舗が含まれていることを確認
    expect(result).toContainEqual<ListStoresByPaymentOrderIdReturnType[number]>(
      {
        id: testMerchantStores[0].id,
        name: testMerchantStores[0].name,
        genre: testMerchantStores[0].genre,
      },
    );
  });

  it("失敗した決済の場合は店舗一覧が取得されないこと", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    // テスト用の決済番号を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // 失敗した決済情報を作成
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.FAILED,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrder.id,
      pointRewardId: testPointReward.id,
    });

    // 店舗一覧を取得
    const result = await listStoresByPaymentOrderId({
      paymentOrderId: testPaymentOrder.id,
    });

    // 店舗一覧が空であることを確認
    expect(result).toHaveLength(0);
  });

  it("非アクティブな加盟店の店舗は取得されないこと", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    // 非アクティブな加盟店を作成
    const inactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // 非アクティブな加盟店の店舗を作成
    await generateTestMerchantStore({
      merchantId: inactiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
      published: true,
    });

    // 非アクティブな加盟店のポイント交換特典を作成
    const inactivePointReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: inactiveMerchant.id,
      providerDivisionId: testProviderDivision.id,
    });

    // テスト用の決済番号を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // 決済情報を作成
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrder.id,
      pointRewardId: inactivePointReward.id,
    });

    // 店舗一覧を取得
    const result = await listStoresByPaymentOrderId({
      paymentOrderId: testPaymentOrder.id,
    });

    // 店舗一覧が空であることを確認
    expect(result).toHaveLength(0);
  });

  it("非アクティブな店舗は取得されないこと", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    // 非アクティブな店舗を作成
    const inactiveMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
      published: true,
    });

    // テスト用の決済番号を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // 決済情報を作成
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrder.id,
      pointRewardId: testPointReward.id,
    });

    // 店舗一覧を取得
    const result = await listStoresByPaymentOrderId({
      paymentOrderId: testPaymentOrder.id,
    });

    // 非アクティブな店舗は取得されないことを確認
    expect(result).not.toContainEqual<
      ListStoresByPaymentOrderIdReturnType[number]
    >({
      id: inactiveMerchantStore.id,
      name: inactiveMerchantStore.name,
      genre: inactiveMerchantStore.genre,
    });
  });

  it("非公開の店舗は取得されないこと", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    // 非公開の店舗を作成
    const nonPublishedMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
      published: false,
    });

    // テスト用の決済番号を作成
    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserWithAccount.userAccount.id,
    });

    // 決済情報を作成
    await generateTestPayment({
      type: PaymentTypeEnum.POINT_REWARD,
      status: PaymentStatusEnum.SUCCESS,
      userAccountId: testUserWithAccount.userAccount.id,
      paymentOrderId: testPaymentOrder.id,
      pointRewardId: testPointReward.id,
    });

    // 店舗一覧を取得
    const result = await listStoresByPaymentOrderId({
      paymentOrderId: testPaymentOrder.id,
    });

    // 非公開の店舗は取得されないことを確認
    expect(result).not.toContainEqual<
      ListStoresByPaymentOrderIdReturnType[number]
    >({
      id: nonPublishedMerchantStore.id,
      name: nonPublishedMerchantStore.name,
      genre: nonPublishedMerchantStore.genre,
    });
  });
});

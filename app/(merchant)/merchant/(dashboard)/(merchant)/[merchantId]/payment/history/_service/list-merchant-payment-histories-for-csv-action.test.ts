import { DateTime } from "@/core/lib/date";
import {
  PaymentStatusEnum,
  PaymentTransactionTypeEnum,
  PaymentTypeEnum,
} from "@/db/schema/payment.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantCoupon } from "@/tests/generators/generate-test-merchant-coupon";
import { generateTestMerchantCouponUsage } from "@/tests/generators/generate-test-merchant-coupon-usage";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPaymentWithTransactions } from "@/tests/generators/generate-test-payment-with-transaction";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listMerchantPaymentHistoriesForCsvAction } from "./list-merchant-payment-histories-for-csv-action";

describe("listMerchantPaymentHistoriesForCsvAction", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();
  const testMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // 他の加盟店（権限チェック用）
  const otherMerchant = await generateTestMerchant();
  const otherMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: otherMerchant.id,
  });

  // 一般ユーザー（権限チェック用）
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店の店舗
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の加盟店クーポン
  const testMerchantCoupon = await generateTestMerchantCoupon({
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    name: "テストクーポン",
    discountAmount: 500,
  });

  // テスト用の加盟店クーポン利用履歴
  const testMerchantCouponUsage = await generateTestMerchantCouponUsage({
    merchantCouponId: testMerchantCoupon.id,
    userAccountId: testUserWithAccount.userAccount.id,
    name: testMerchantCoupon.name,
    merchantStoreName: testStore.name,
    discountAmount: testMerchantCoupon.discountAmount,
    usedAt: DateTime.fromObject({ year: 2024, month: 1, day: 5 })
      .startOf("day")
      .toJSDate(),
  });

  // テスト用の決済データ（成功 - 利用）
  const testSuccessUsePayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.USE,
    price: 1000,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    status: PaymentStatusEnum.SUCCESS,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 10 })
      .startOf("day")
      .toJSDate(),
    transactions: () => ({
      type: PaymentTransactionTypeEnum.VALUE,
      amountUsed: 1000,
    }),
  });

  // テスト用の決済データ（成功 - チャージ）
  const testSuccessChargePayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.CHARGE,
    price: 2000,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    status: PaymentStatusEnum.SUCCESS,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 15 })
      .startOf("day")
      .toJSDate(),
    transactions: () => ({
      type: PaymentTransactionTypeEnum.VALUE,
      amountCharged: 2000,
    }),
  });

  // テスト用の決済データ（成功 - 返金）
  const testSuccessReturnPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.RETURN,
    price: 500,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    status: PaymentStatusEnum.SUCCESS,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 20 })
      .startOf("day")
      .toJSDate(),
    transactions: () => ({
      type: PaymentTransactionTypeEnum.VALUE,
      amountUsed: 500,
    }),
  });

  // テスト用の決済データ（成功 - 加盟店クーポン利用）
  const testSuccessMerchantCouponUsePayment =
    await generateTestPaymentWithTransactions({
      type: PaymentTypeEnum.MERCHANT_COUPON_USE,
      price: 500,
      transactionLength: 1,
      userAccountId: testUserWithAccount.userAccount.id,
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      status: PaymentStatusEnum.SUCCESS,
      tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 25 })
        .startOf("day")
        .toJSDate(),
      transactions: () => ({
        type: PaymentTransactionTypeEnum.VALUE,
        amountUsed: 500,
        merchantCouponUsageId: testMerchantCouponUsage.id,
      }),
    });

  // テスト用の決済データ（失敗 - 集計対象外）
  const testFailedPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.USE,
    price: 1000,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    status: PaymentStatusEnum.FAILED,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 1 })
      .startOf("day")
      .toJSDate(),
    transactions: () => ({
      type: PaymentTransactionTypeEnum.VALUE,
      amountUsed: 1000,
    }),
  });

  // テスト用の決済データ（対象外の取引種別 - 集計対象外）
  const testPointEventPayment = await generateTestPaymentWithTransactions({
    type: PaymentTypeEnum.POINT_EVENT,
    price: 100,
    transactionLength: 1,
    userAccountId: testUserWithAccount.userAccount.id,
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    status: PaymentStatusEnum.SUCCESS,
    tranAt: DateTime.fromObject({ year: 2024, month: 1, day: 30 })
      .startOf("day")
      .toJSDate(),
    transactions: () => ({
      type: PaymentTransactionTypeEnum.POINT,
      pointUsed: 100,
    }),
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にCSV用加盟店決済履歴データを取得できる", async () => {
    mockCheckCurrentUser(testMerchantAdmin);

    const result = await listMerchantPaymentHistoriesForCsvAction(
      testMerchant.id,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBe(4); // 成功した4つの決済（USE, CHARGE, RETURN, MERCHANT_COUPON_USE）

    // 利用決済のデータの内容確認
    const useData = result.data.find(
      (item) => item.id === testSuccessUsePayment.id,
    );
    expect(useData).toBeDefined();
    expect(useData).toMatchObject({
      id: testSuccessUsePayment.id,
      paymentOrderId: testSuccessUsePayment.paymentOrderId,
      merchantId: testMerchant.id,
      merchantCustomId: testMerchant.customId,
      merchantName: testMerchant.name,
      merchantStoreId: testStore.id,
      merchantStoreName: testStore.name,
      type: PaymentTypeEnum.USE,
      price: 1000,
    });

    // チャージ決済のデータの内容確認
    const chargeData = result.data.find(
      (item) => item.id === testSuccessChargePayment.id,
    );
    expect(chargeData).toBeDefined();
    expect(chargeData).toMatchObject({
      id: testSuccessChargePayment.id,
      type: PaymentTypeEnum.CHARGE,
      price: 2000,
    });

    // 返金決済のデータの内容確認
    const returnData = result.data.find(
      (item) => item.id === testSuccessReturnPayment.id,
    );
    expect(returnData).toBeDefined();
    expect(returnData).toMatchObject({
      id: testSuccessReturnPayment.id,
      type: PaymentTypeEnum.RETURN,
      price: 500,
    });

    // 加盟店クーポン利用決済のデータの内容確認（金額がクーポン割引額に変換されている）
    const merchantCouponUseData = result.data.find(
      (item) => item.id === testSuccessMerchantCouponUsePayment.id,
    );
    expect(merchantCouponUseData).toBeDefined();
    expect(merchantCouponUseData).toMatchObject({
      id: testSuccessMerchantCouponUsePayment.id,
      type: PaymentTypeEnum.MERCHANT_COUPON_USE,
      price: testMerchantCouponUsage.discountAmount, // 割引額に変換されている
    });

    // 成功ステータスのデータのみが取得されることを確認（失敗した決済は含まれない）
    const failedData = result.data.find(
      (item) => item.id === testFailedPayment.id,
    );
    expect(failedData).toBeUndefined();

    // 対象の取引種別のみが取得されることを確認（対象外の取引種別は含まれない）
    const pointEventData = result.data.find(
      (item) => item.id === testPointEventPayment.id,
    );
    expect(pointEventData).toBeUndefined();

    // 対象の取引種別のみが含まれていることを確認
    const targetTypes = [
      PaymentTypeEnum.USE,
      PaymentTypeEnum.RETURN,
      PaymentTypeEnum.USE_CANCEL,
      PaymentTypeEnum.CHARGE,
      PaymentTypeEnum.CHARGE_CANCEL,
      PaymentTypeEnum.MERCHANT_COUPON_USE,
    ];

    for (const item of result.data) {
      expect(targetTypes).toContain(item.type);
    }

    // ソート順の確認（取引日時の降順）
    const tranAtList = result.data.map((item) => item.tranAt);
    const sortedTranAtList = [...tranAtList].sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime(),
    );
    expect(tranAtList).toEqual(sortedTranAtList);
  });

  it("他の加盟店の管理者はアクセスできない", async () => {
    mockCheckCurrentUser(otherMerchantAdmin);

    const result = await listMerchantPaymentHistoriesForCsvAction(
      testMerchant.id,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外の成功レスポンスが返されました");
    }

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("加盟店決済履歴データの取得に失敗しました");
  });

  it("一般ユーザーはアクセスできない", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    const result = await listMerchantPaymentHistoriesForCsvAction(
      testMerchant.id,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外の成功レスポンスが返されました");
    }

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("加盟店決済履歴データの取得に失敗しました");
  });
});

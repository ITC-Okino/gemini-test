import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/schema/payment.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayments } from "@/tests/generators/generate-test-payment";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPaymentHistoriesForCsvAction } from "./list-payment-histories-for-csv-action";

describe("listPaymentHistoriesForCsvAction", async () => {
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店の店舗
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用の決済データを作成（成功ステータスのもの）
  const successPayments = await generateTestPayments(5, (index) => ({
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    type: index % 2 === 0 ? PaymentTypeEnum.USE : PaymentTypeEnum.CHARGE,
    status: PaymentStatusEnum.SUCCESS,
    price: 1000 + index * 100,
    tranAt: new Date(Date.now() - index * 1000),
  }));

  // テスト用の決済データを作成（失敗ステータスのもの - これらは結果に含まれない）
  const failedPayments = await generateTestPayments(2, (index) => ({
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    type: PaymentTypeEnum.USE,
    status: PaymentStatusEnum.FAILED,
    price: 500,
    tranAt: new Date(Date.now() - (index + 10) * 1000),
  }));

  // テスト用の決済データを作成（対象外の取引種別 - これらは結果に含まれない）
  const excludedTypePayments = await generateTestPayments(1, () => ({
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    type: PaymentTypeEnum.POINT_REWARD,
    status: PaymentStatusEnum.SUCCESS,
    price: 200,
    tranAt: new Date(Date.now() - 20 * 1000),
  }));

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("CSV出力用の決済履歴データを正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithProviderMember);

    // 決済履歴データを取得
    const result = await listPaymentHistoriesForCsvAction();

    // 基本的な成功レスポンスの確認
    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBeGreaterThanOrEqual(5);

    // データフィルタリングの検証
    const resultPaymentIds = result.data.map((payment) => payment.id);

    // 成功ステータスのデータが含まれていることを確認
    const successPaymentIds = successPayments.map((payment) => payment.id);
    expect(successPaymentIds.some((id) => resultPaymentIds.includes(id))).toBe(
      true,
    );

    // 失敗ステータスのデータが除外されていることを確認
    const failedPaymentIds = failedPayments.map((payment) => payment.id);
    expect(failedPaymentIds.every((id) => !resultPaymentIds.includes(id))).toBe(
      true,
    );

    // 対象外の取引種別のデータが除外されていることを確認
    const excludedPaymentIds = excludedTypePayments.map(
      (payment) => payment.id,
    );
    expect(
      excludedPaymentIds.every((id) => !resultPaymentIds.includes(id)),
    ).toBe(true);

    // 表示対象の取引種別のデータのみが含まれることを確認
    const allowedTypes = [
      PaymentTypeEnum.USE,
      PaymentTypeEnum.RETURN,
      PaymentTypeEnum.USE_CANCEL,
      PaymentTypeEnum.CHARGE,
      PaymentTypeEnum.CHARGE_CANCEL,
      PaymentTypeEnum.MERCHANT_COUPON_USE,
    ] as const;

    expect(
      result.data.every((payment) =>
        allowedTypes.includes(payment.type as (typeof allowedTypes)[number]),
      ),
    ).toBe(true);

    // データの構造を確認
    const firstPayment = result.data[0];
    expect(firstPayment).toHaveProperty("id");
    expect(firstPayment).toHaveProperty("paymentOrderId");
    expect(firstPayment).toHaveProperty("tranAt");
    expect(firstPayment).toHaveProperty("merchantId");
    expect(firstPayment).toHaveProperty("merchantCustomId");
    expect(firstPayment).toHaveProperty("merchantName");
    expect(firstPayment).toHaveProperty("merchantStoreId");
    expect(firstPayment).toHaveProperty("merchantStoreName");
    expect(firstPayment).toHaveProperty("type");
    expect(firstPayment).toHaveProperty("price");
    expect(firstPayment).toHaveProperty("discountAmount");

    // ソート順の確認（取引日時の降順）
    for (let i = 0; i < result.data.length - 1; i++) {
      expect(result.data[i].tranAt >= result.data[i + 1].tranAt).toBe(true);
    }
  });

  it("ユーザーが自治体に所属していない場合、エラーが返されること", async () => {
    mockCheckCurrentUser(testUserWithAccount);

    const result = await listPaymentHistoriesForCsvAction();

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外の成功レスポンスが返されました");
    }

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("決済履歴データの取得に失敗しました");
  });
});

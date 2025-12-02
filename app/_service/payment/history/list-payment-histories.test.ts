import { afterAll, describe, expect, it, vi } from "vitest";

import type { PageSizeEnum } from "@/core/types/data-table";
import { PaymentTypeEnum } from "@/db/schema/payment.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayments } from "@/tests/generators/generate-test-payment";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { listPaymentHistories } from "./list-payment-histories";

describe("listPaymentHistories", async () => {
  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithAccount = await generateTestUserWithAccount();
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店の店舗
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  const testPaymentCount = 3;

  // テスト用の取引
  await generateTestPayments(10, (index) => ({
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    type: index % 2 === 0 ? PaymentTypeEnum.USE : PaymentTypeEnum.CHARGE,
    tranAt: new Date(Date.now() - index * 1000),
  }));

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("取引履歴を正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const pageSize = testPaymentCount as PageSizeEnum;

    const result = await listPaymentHistories({
      pageSize,
    });
    expect(result.payments).toHaveLength(pageSize);
    expect(result.count).toBeGreaterThanOrEqual(pageSize);
  });

  it("検索文字列が正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const searchTerm = testStore.name;
    const result = await listPaymentHistories({
      filter: { search: searchTerm },
    });

    expect(
      result.payments.every(
        (payment) =>
          payment.merchantName?.includes(searchTerm) ||
          payment.merchantStoreName?.includes(searchTerm),
      ),
    ).toBe(true);
  });

  it("取引種別でフィルタリングが正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const result = await listPaymentHistories({
      filter: { type: [PaymentTypeEnum.USE] },
    });

    expect(
      result.payments.every((payment) => payment.type === PaymentTypeEnum.USE),
    ).toBe(true);
  });

  it("期間フィルターが正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const from = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24時間前
    const to = new Date();

    const result = await listPaymentHistories({
      filter: { from, to },
    });

    expect(
      result.payments.every(
        (payment) => payment.tranAt >= from && payment.tranAt <= to,
      ),
    ).toBe(true);
  });

  it("ユーザーが自治体に所属していない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(listPaymentHistories({})).rejects.toThrow();
  });
});

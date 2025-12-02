import type { PageSizeEnum } from "@/core/types/data-table";
import { db, paymentTransactions, payments } from "@/db";
import {
  PaymentStatusEnum,
  PaymentTransactionVolumeTypeEnum,
  PaymentTypeEnum,
} from "@/db/schema/payment.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { createId } from "@paralleldrive/cuid2";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPointHistories } from "./list-point-histories";

describe("listPointHistories", async () => {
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

  const testPointHistoryCount = 3;
  // テスト用のポイント履歴を3件作成
  await Promise.all(
    Array.from({ length: testPointHistoryCount }).map(async () => {
      const payment = await db
        .insert(payments)
        .values({
          status: PaymentStatusEnum.SUCCESS,
          userAccountId: testUserWithAccount.userAccount.id,
          merchantId: testMerchant.id,
          merchantStoreId: testStore.id,
          type: PaymentTypeEnum.POINT_REWARD,
          price: 100,
          tranAt: new Date(),
        })
        .returning();

      await db.insert(paymentTransactions).values({
        orderNo: createId(),
        reqNo: "0000",
        status: "SUCCESS",
        type: "POINT",
        paymentId: payment[0].id,
        volumeType: PaymentTransactionVolumeTypeEnum.POINT,
        volume: 100,
      });

      return payment;
    }),
  );

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("ポイント履歴を正常に取得できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const pageSize = testPointHistoryCount as PageSizeEnum;

    const result = await listPointHistories({
      pageSize,
    });

    expect(result.payments).toHaveLength(pageSize);
    expect(result.count).toBeGreaterThanOrEqual(pageSize);
  });

  it("検索文字列が正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const searchTerm = testStore.name;
    const result = await listPointHistories({
      filter: { search: searchTerm },
    });

    expect(
      result.payments.every(
        (payment) =>
          payment.merchantStoreName?.includes(searchTerm) ||
          payment.pointRewardName?.includes(searchTerm),
      ),
    ).toBe(true);
  });

  it("区分でフィルタリングが正しく適用されること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const result = await listPointHistories({
      filter: { type: [PaymentTypeEnum.POINT_REWARD] },
    });

    expect(
      result.payments.every(
        (payment) => payment.type === PaymentTypeEnum.POINT_REWARD,
      ),
    ).toBe(true);
  });

  it("ユーザーが自治体に所属していない場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithAccount);

    await expect(listPointHistories({})).rejects.toThrow();
  });
});

import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getPaymentOrder } from "./get-payment-order";

describe("getPaymentOrder", async () => {
  const userWithAccount = await generateTestUserWithAccount();
  const userAccount = userWithAccount.userAccount;

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("未決済のpaymentOrderを正常に取得できること", async () => {
    mockCheckUserWithAccount(userWithAccount);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: userAccount.id,
    });

    const result = await getPaymentOrder({
      paymentOrderId: paymentOrder.id,
    });
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBe(paymentOrder.id);
    expect(result.isPaid).toBe(false);
    expect(result.isLatest).toBe(true);
    expect(result.isExpired).toBe(false);
  });

  it("決済済みのpaymentOrderを正常に取得できること", async () => {
    mockCheckUserWithAccount(userWithAccount);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: userAccount.id,
    });

    await generateTestPayment({
      type: "USE",
      methodType: "MPM",
      userAccountId: userAccount.id,
      paymentOrderId: paymentOrder.id,
    });

    const result = await getPaymentOrder({
      paymentOrderId: paymentOrder.id,
    });
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBe(paymentOrder.id);
    expect(result.isPaid).toBe(true);
  });

  it("最新でないpaymentOrderの場合、isLatestがfalseを返すこと", async () => {
    mockCheckUserWithAccount(userWithAccount);

    const oldPaymentOrder = await generateTestPaymentOrder({
      userAccountId: userAccount.id,
    });

    await generateTestPaymentOrder({
      userAccountId: userAccount.id,
    });

    const result = await getPaymentOrder({
      paymentOrderId: oldPaymentOrder.id,
    });
    expect(result.isLatest).toBe(false);
  });

  it("有効期限切れのpaymentOrderの場合、isExpiredがtrueを返すこと", async () => {
    mockCheckUserWithAccount(userWithAccount);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: userAccount.id,
      createdAt: new Date(Date.now() - 30 * 60 * 1000), // 実行時の30分前の日付
    });

    const result = await getPaymentOrder({
      paymentOrderId: paymentOrder.id,
    });
    expect(result.isExpired).toBe(true);
  });

  it("paymentOrder が存在しない場合、nullを返すこと", async () => {
    mockCheckUserWithAccount(userWithAccount);
    const result = await getPaymentOrder({
      paymentOrderId: "not-exist-id",
    });
    expect(result.data).toBeNull();
    expect(result.isLatest).toBe(false);
    expect(result.isExpired).toBe(false);
  });
});

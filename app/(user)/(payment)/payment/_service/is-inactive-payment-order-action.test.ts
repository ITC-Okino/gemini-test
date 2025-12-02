import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { describe, expect, it } from "vitest";
import { isInactivePaymentOrderAction } from "./is-inactive-payment-order-action";

describe("checkInactivePaymentOrderAction", async () => {
  const userWithAccount = await generateTestUserWithAccount();
  const userAccount = userWithAccount.userAccount;

  it("未決済で、最新で、有効期限切れではない paymentOrder の場合, false を返すこと", async () => {
    mockCheckUserWithAccount(userWithAccount);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: userAccount.id,
    });

    const result = await isInactivePaymentOrderAction({
      paymentOrderId: paymentOrder.id,
    });
    expect(result).toBe(false);
  });

  it("決済済みの paymentOrder の場合, true を返すこと", async () => {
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

    const result = await isInactivePaymentOrderAction({
      paymentOrderId: paymentOrder.id,
    });
    expect(result).toBe(true);
  });

  it("最新でない paymentOrder の場合, true を返すこと", async () => {
    mockCheckUserWithAccount(userWithAccount);

    const oldPaymentOrder = await generateTestPaymentOrder({
      userAccountId: userAccount.id,
    });

    await generateTestPaymentOrder({
      userAccountId: userAccount.id,
    });

    const result = await isInactivePaymentOrderAction({
      paymentOrderId: oldPaymentOrder.id,
    });
    expect(result).toBe(true);
  });

  it("有効期限切れの paymentOrder の場合, true を返すこと", async () => {
    mockCheckUserWithAccount(userWithAccount);

    const paymentOrder = await generateTestPaymentOrder({
      userAccountId: userAccount.id,
      createdAt: new Date(Date.now() - 30 * 60 * 1000), // 実行時の30分前の日付
    });

    const result = await isInactivePaymentOrderAction({
      paymentOrderId: paymentOrder.id,
    });
    expect(result).toBe(true);
  });

  it("paymentOrder が存在しない場合, true を返すこと", async () => {
    mockCheckUserWithAccount(userWithAccount);
    const result = await isInactivePaymentOrderAction({
      paymentOrderId: "not-exist-id",
    });
    expect(result).toBe(true);
  });
});

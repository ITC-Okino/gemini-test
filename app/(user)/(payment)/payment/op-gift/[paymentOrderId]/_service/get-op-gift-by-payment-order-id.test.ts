import { describe, expect, test } from "vitest";
import { getOPGiftByPaymentOrderId } from "./get-op-gift-by-payment-order-id";

describe("getOPGiftByPaymentOrderId", () => {
  test("関数が正しくエクスポートされている", () => {
    expect(getOPGiftByPaymentOrderId).toBeDefined();
    expect(typeof getOPGiftByPaymentOrderId).toBe("function");
  });

  // TODO: 統合テストを追加
});

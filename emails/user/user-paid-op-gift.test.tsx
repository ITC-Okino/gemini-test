import { opGiftConfig } from "@/app/_config/op-gift/config";
import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import UserPaidOPGiftEmail from "./user-paid-op-gift";

describe("user-paid-op-gift.test.tsx", () => {
  test("renders OP gift email correctly", async () => {
    const props = {
      payerName: "テストユーザー",
      rewardName: "小田急ポイント 500ポイント分",
      price: 500,
      paymentOrderId: "test-payment-order-id-123",
      expiresAt: new Date("2025-12-31T23:59:59+09:00"),
      expirationLabel: opGiftConfig.expirationLabel,
    };

    const html = await render(<UserPaidOPGiftEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
    expect(html).toContain("テストユーザー");
    expect(html).toContain("小田急ポイント 500ポイント分");
    expect(html).toContain("500ポイント");
    expect(html).toContain("/payment/op-gift/test-payment-order-id-123");
    expect(html).toContain("2025年12月31日 23時59分");
  });
});

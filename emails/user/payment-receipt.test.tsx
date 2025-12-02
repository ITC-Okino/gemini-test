import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import PaymentReceiptEmail from "./payment-receipt";

describe("payment-receipt.test.tsx", () => {
  test("renders payment receipt email correctly", async () => {
    const props = {
      date: new Date("2024-01-01T09:00:00+09:00"),
      price: 1000,
      storeName: "テスト店舗",
      payerName: "テストユーザー",
      detailsUrl: "https://example.com/details",
    };

    const html = await render(<PaymentReceiptEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });
});

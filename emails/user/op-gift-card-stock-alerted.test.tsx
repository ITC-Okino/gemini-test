import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import OPGiftCardStockAlertedEmail from "./op-gift-card-stock-alerted";

describe("op-gift-card-stock-alerted.test.tsx", () => {
  test("renders OP gift card stock alert email correctly", async () => {
    const props = {
      cardStockUrl:
        "https://example.com/provider/point/op-gift/test-reward-id/card-stock",
    };

    const html = await render(<OPGiftCardStockAlertedEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
    expect(html).toContain("OPギフトコード在庫の残りが少なくなりました");
    expect(html).toContain(props.cardStockUrl);
    expect(html).toContain(
      "ダッシュボードにアクセスして、在庫を追加してください",
    );
  });
});

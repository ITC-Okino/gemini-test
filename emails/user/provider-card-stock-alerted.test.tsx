import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import ProviderCardStockAlertedEmail from "./provider-card-stock-alerted";

describe("provider-card-stock-alerted.test.tsx", () => {
  test("renders provider card stock alerted email correctly", async () => {
    const props = {
      cardStockUrl: "https://example.com/provider/card-stock",
    };

    const html = await render(<ProviderCardStockAlertedEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });
});

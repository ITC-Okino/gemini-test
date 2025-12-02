import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import UserPaidPointRewardEmail from "./user-paid-point-reward";

describe("user-paid-point-reward.test.tsx", () => {
  test("renders point reward email correctly with count", async () => {
    const props = {
      appName: "テストサイト",
      payerName: "テストユーザー",
      rewardName: "こまえ縄文マドレーヌ4個セット",
      count: 2,
      price: 1000,
      historyUrl: "https://example.com/payment/rewards/history",
    };

    const html = await render(<UserPaidPointRewardEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });

  test("renders point reward email correctly without count", async () => {
    const props = {
      payerName: "テストユーザー",
      rewardName: "こまえ縄文マドレーヌ4個セット",
      price: 1000,
      historyUrl: "https://example.com/payment/rewards/history",
    };

    const html = await render(<UserPaidPointRewardEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });
});

import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import UserPaidPointRewardToProviderEmail from "./user-paid-point-reward-to-provider";

describe("user-paid-point-reward-to-provider.test.tsx", () => {
  test("renders point reward email to provider correctly with count", async () => {
    const html = await render(
      <UserPaidPointRewardToProviderEmail detailsUrl="https://example.com" />,
      { pretty: true },
    );

    expect(html).toMatchSnapshot();
  });
});

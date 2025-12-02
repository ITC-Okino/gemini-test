import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import InactiveAccountEmail from "./inactive-account";

describe("inactive-account.test.tsx", () => {
  test("renders inactive account email correctly", async () => {
    const props = {
      email: "test@example.com",
    };

    const html = await render(<InactiveAccountEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });
});

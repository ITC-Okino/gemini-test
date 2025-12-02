// import userEvent from "@testing-library/user-event";
import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import Default from "./delete-account";

describe("delete-account.test.tsx", () => {
  test("delete-account.test.tsx", async () => {
    const html = await render(
      Default({
        name: "テストユーザー",
        deletedAt: "2025年02月03日 23時59分",
      }),
      {
        pretty: true,
      },
    );
    expect(html).toMatchSnapshot();
  });
});

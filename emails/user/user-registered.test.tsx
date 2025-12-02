// import userEvent from "@testing-library/user-event";
import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import Default from "./user-registered";

describe("user-registered.test.tsx", () => {
  test("user-registered.test.tsx", async () => {
    const html = await render(
      Default({
        userName: "テストユーザー",
      }),
      {
        pretty: true,
      },
    );
    expect(html).toMatchSnapshot();
  });
});

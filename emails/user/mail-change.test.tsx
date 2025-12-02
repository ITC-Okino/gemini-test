// import userEvent from "@testing-library/user-event";
import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import Default from "./mail-change";

describe("mail-change.test.tsx", () => {
  test("mail-change.test.tsx", async () => {
    const html = await render(
      Default({
        name: "テスト太郎",
        authExpiresAt: new Date("2022-01-01T00:00:00Z"),
        authUrl: "http://localhost:3000/mail-change",
        newEmail: "mailchange@example.com",
      }),
      {
        pretty: true,
      },
    );
    expect(html).toMatchSnapshot();
  });
});

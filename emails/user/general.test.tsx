// import userEvent from "@testing-library/user-event";
import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";

import Default from "./general";

describe("general.test.tsx", () => {
  test("general.test.tsx", async () => {
    const html = await render(
      Default({
        title: "タイトル",
        description: "説明",
        linkTitle: "リンクのタイトル",
        url: "https://example.com",
      }),
      {
        pretty: true,
      },
    );
    expect(html).toMatchSnapshot();
  });
});

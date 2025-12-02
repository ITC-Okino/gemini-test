import type { MagicLinkLoginType } from "@/core/lib/auth/plugins/magic-link-client";
import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";
import UserLoginEmail from "./user-login";

describe("user-login.test.tsx", () => {
  const baseProps = {
    authUrl: "https://example.com/login",
    authExpiresAt: new Date("2024-03-21T15:00:00Z"),
  };

  test("一般ユーザーのログインメールが正しくレンダリングされる", async () => {
    const props = {
      ...baseProps,
      type: "login:user" as MagicLinkLoginType,
    };

    const html = await render(<UserLoginEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });

  test("自治体ユーザーのログインメールが正しくレンダリングされる", async () => {
    const props = {
      ...baseProps,
      type: "login:provider" as MagicLinkLoginType,
    };

    const html = await render(<UserLoginEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });

  test("加盟店ユーザーのログインメールが正しくレンダリングされる", async () => {
    const props = {
      ...baseProps,
      type: "login:merchant" as MagicLinkLoginType,
    };

    const html = await render(<UserLoginEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });

  test("ストアユーザーのログインメールが正しくレンダリングされる", async () => {
    const props = {
      ...baseProps,
      type: "login:merchant-store" as MagicLinkLoginType,
    };

    const html = await render(<UserLoginEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });
});

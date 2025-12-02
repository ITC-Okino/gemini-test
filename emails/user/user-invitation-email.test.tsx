import type { MagicLinkInvitationType } from "@/core/lib/auth/plugins/magic-link-client";
import { render } from "@react-email/components";
import { describe, expect, test } from "vitest";
import UserInvitationEmail from "./user-invitation-email";

describe("user-invite-email.test.tsx", () => {
  const baseProps = {
    authUrl: "https://example.com/login",
    authExpiresAt: new Date("2024-03-21T15:00:00Z"),
  };

  test("店舗招待メールが正しくレンダリングされる", async () => {
    const props = {
      ...baseProps,
      type: "invitation:merchant-store" as MagicLinkInvitationType,
      inviteesName: null,
    };

    const html = await render(<UserInvitationEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });

  test("招待者名ありのダッシュボード招待メールが正しくレンダリングされる", async () => {
    const props = {
      ...baseProps,
      type: "invitation:dashboard" as MagicLinkInvitationType,
      inviteesName: "山田太郎",
    };

    const html = await render(<UserInvitationEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });

  test("招待者名なしのダッシュボード招待メールが正しくレンダリングされる", async () => {
    const props = {
      ...baseProps,
      type: "invitation:dashboard" as MagicLinkInvitationType,
      inviteesName: null,
    };

    const html = await render(<UserInvitationEmail {...props} />, {
      pretty: true,
    });

    expect(html).toMatchSnapshot();
  });
});

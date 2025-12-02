import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import { sendMail } from "@/core/lib/mail/send-mail";
import UserInvitationEmail from "@/emails/user/user-invitation-email";
import UserLoginEmail from "@/emails/user/user-login";
import { magicLink } from "better-auth/plugins";
import { after } from "next/server";
import { isDevelopment } from "../../utils/process";
import {
  type MagicLinkType,
  isInvitationMagicLinkType,
  magicLinkExpiresIn,
} from "./magic-link-client";

/**
 * MagicLink 認証のためのプラグイン。
 *
 * @see {@link https://www.better-auth.com/docs/plugins/magic-link}
 */
export const magicLinkPlugin = magicLink({
  expiresIn: magicLinkExpiresIn,
  sendMagicLink: (params, request) => {
    const email = params.email;
    const authUrl = params.url;
    const authUrlExpiresIn = magicLinkExpiresIn;
    const authExpiresAt = DateTime.now()
      .plus({ seconds: authUrlExpiresIn })
      .toJSDate();
    const searchParams = request?.url
      ? new URL(request.url).searchParams
      : new URLSearchParams();

    // 追加パラメーター
    const type = searchParams.get("type") as MagicLinkType;
    const inviteesName = searchParams.get("inviteesName");

    // 開発時はログを出力する
    if (isDevelopment) {
      console.debug("\n--------");
      console.debug("【MagicLink】\n", {
        type,
        email,
        url: authUrl,
      });
      console.debug("--------\n");
      return;
    }

    // メール送信処理
    after(async () => {
      // 招待マジックリンクの場合
      if (isInvitationMagicLinkType(type)) {
        await sendMail({
          type: "react",
          sendTo: [email],
          subject:
            type === "invitation:merchant-store"
              ? `【${siteConfig.name}】対象店舗に登録されました`
              : `【${siteConfig.name}】ダッシュボードに招待されました`,
          react: UserInvitationEmail({
            type,
            authUrl,
            authExpiresAt,
            inviteesName,
          }),
        });
        return;
      }

      // ログインマジックリンクの場合
      await sendMail({
        type: "react",
        sendTo: [email],
        subject: `【${siteConfig.name}】ログインのお手続きについて`,
        react: UserLoginEmail({
          type,
          authUrl,
          authExpiresAt,
        }),
      });
      return;
    });
  },
});

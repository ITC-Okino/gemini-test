import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import { sendMail } from "@/core/lib/mail/send-mail";
import { isDevelopment } from "@/core/lib/utils/process";
import { db, users } from "@/db";
import {
  ActiveStatusEnum,
  merchantMembers,
  providerMembers,
  userAccounts,
  userAuthVerifications,
} from "@/db/schema";
import { merchantStoreMembers } from "@/db/schema/merchant";
import MailChangeEmail from "@/emails/user/mail-change";
import { originCheck } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { generateRandomString } from "better-auth/crypto";
import { createAuthEndpoint } from "better-auth/plugins";
import type { BetterAuthPlugin, User } from "better-auth/types/plugins";
import { and, eq } from "drizzle-orm";
import { forbidden } from "next/navigation";
import { after } from "next/server";
import { object, optional, safeParse, string } from "valibot";
import { isSuperUser } from "../../role/utils";
import { safeJSONParse } from "../../utils/json";
import { checkCurrentUser } from "../user/current";
import {
  userAccountChangeEmailExpiresIn,
  userAccountChangeEmailVerificationValueSchema,
} from "./user-account-change-email-client";

/**
 * ユーザーアカウントのメールアドレスを変更するプラグイン。
 *
 * @see {@link https://github.com/better-auth/better-auth/blob/main/packages/better-auth/src/plugins/magic-link/index.ts}
 */
export const userAccountChangeEmailPlugin = {
  id: "user-account-change-email",
  endpoints: {
    // #######################################
    // ## Change User Account Email Request ##
    // #######################################

    changeUserAccountEmail: createAuthEndpoint(
      "/user-account/change-email",
      {
        method: "POST",
        requireHeaders: true,
        body: object({
          newEmail: string(),
          callbackURL: optional(string()),
        }),
      },
      async (ctx) => {
        // リクエストユーザーを取得
        const requestUser = await checkCurrentUser();
        const [requestUserAccount] = await db
          .select({
            id: userAccounts.id,
            name: userAccounts.name,
          })
          .from(userAccounts)
          .where(
            and(
              eq(userAccounts.userId, requestUser.id),
              eq(userAccounts.status, ActiveStatusEnum.ACTIVE),
            ),
          )
          .limit(1);

        // ユーザーアカウントが存在しない場合はエラー
        if (!requestUserAccount) {
          return forbidden();
        }

        // リクエストボディを取得
        const oldEmail = requestUser.email;
        const newEmail = ctx.body.newEmail;
        if (oldEmail === newEmail) return ctx.json({ status: false });

        // 新しいメールアドレスが既に使用されていないか確認（変更できない場合もセキュリティの観点から true を返却する）
        const canChange = await canChangeUserAccountEmail(newEmail);
        if (!canChange) return ctx.json({ status: true });

        // 認証トークンの生成
        const token = generateRandomString(32, "a-z", "A-Z");
        const authExpiresAt = DateTime.now()
          .plus({ seconds: userAccountChangeEmailExpiresIn })
          .toJSDate();

        // 認証トークンの保存
        await db.insert(userAuthVerifications).values({
          identifier: token,
          value: JSON.stringify({
            oldEmail,
            newEmail,
          }),
          expiresAt: authExpiresAt,
        });

        // 認証URLの生成
        const callbackURL = ctx.body.callbackURL;
        const authUrl = `${ctx.context.baseURL}/user-account/change-email/verify?${new URLSearchParams({ token, ...(callbackURL ? { callbackURL } : {}) }).toString()}`;

        // メール送信
        sendChangeMail({
          newEmail,
          userName: requestUserAccount.name,
          authUrl,
          authExpiresAt,
        });

        // 成功
        return ctx.json({
          status: true,
        });
      },
    ),

    // ######################################
    // ## Verify Change User Account Email ##
    // ######################################

    verifyUserAccountChangeEmail: createAuthEndpoint(
      "/user-account/change-email/verify",
      {
        method: "GET",
        requireHeaders: true,
        use: [
          originCheck((ctx) =>
            ctx.query.callbackURL
              ? decodeURIComponent(ctx.query.callbackURL)
              : "/",
          ),
        ],
        query: object({
          token: string(),
          callbackURL: optional(string()),
        }),
      },
      async (ctx) => {
        // トークンを取得
        const token = ctx.query.token;

        // リダイレクトURLを取得
        const baseURL = ctx.context.options.baseURL;
        const rawCallbackURL = ctx.query.callbackURL
          ? decodeURIComponent(ctx.query.callbackURL)
          : "/";
        const callbackURL = rawCallbackURL?.startsWith("http")
          ? rawCallbackURL
          : rawCallbackURL
            ? `${baseURL}${rawCallbackURL}`
            : baseURL;
        if (!callbackURL) {
          throw ctx.redirect(`${baseURL}?error=INVALID_CALLBACK_URL`);
        }

        // 認証情報を取得
        const verification =
          await ctx.context.internalAdapter.findVerificationValue(token);
        if (!verification) {
          throw ctx.redirect(`${callbackURL}?error=INVALID_TOKEN`);
        }

        // 認証トークンを削除
        await ctx.context.internalAdapter.deleteVerificationValue(
          verification.id,
        );

        // 認証トークンの有効期限をチェック
        if (verification.expiresAt < DateTime.now().toJSDate()) {
          throw ctx.redirect(`${callbackURL}?error=EXPIRED_TOKEN`);
        }

        // 認証トークンの値をパース
        const unsafeVerificationValue = safeJSONParse(verification.value);
        const verificationValueResult = safeParse(
          userAccountChangeEmailVerificationValueSchema,
          unsafeVerificationValue,
        );
        if (!verificationValueResult.success) {
          return ctx.redirect(`${callbackURL}?error=INVALID_TOKEN`);
        }

        // 認証トークンの値を取得
        const oldEmail = verificationValueResult.output.oldEmail;
        const newEmail = verificationValueResult.output.newEmail;

        // メールアドレスを変更可能かどうかを確認
        const canChange = await canChangeUserAccountEmail(newEmail);
        if (!canChange) {
          return ctx.redirect(`${callbackURL}?error=INVALID_TOKEN`);
        }

        // メールアドレスを更新
        const [user] = await db
          .update(users)
          .set({
            email: newEmail,
            emailVerified: true,
          })
          .where(eq(users.email, oldEmail))
          .returning({
            id: users.id,
            email: users.email,
            emailVerified: users.emailVerified,
            name: users.name,
            image: users.image,
            createdAt: users.createdAt,
            updatedAt: users.updatedAt,
          });

        // ユーザーが存在しない場合はエラーページにリダイレクト
        if (!user) {
          return ctx.redirect(`${callbackURL}?error=INVALID_TOKEN`);
        }

        // セッションを更新
        const session = await ctx.context.internalAdapter.createSession(
          user.id,
          ctx,
        );

        // セッションを設定
        await setSessionCookie(ctx, {
          session,
          user: user as User,
        });

        // リダイレクト
        return ctx.redirect(callbackURL);
      },
    ),
  },
} satisfies BetterAuthPlugin;

/**
 * メールアドレス変更可能かどうかを確認する。
 */
export async function canChangeUserAccountEmail(email: string) {
  // スーパーユーザーの場合は変更不可
  if (isSuperUser({ email })) {
    return false;
  }

  // 新しいメールアドレスが既に使用されていないか確認
  const [targetUser] = await db
    .select({
      id: users.id,
      email: users.email,
      userAccountId: userAccounts.id,
      providerMemberId: providerMembers.id,
      merchantMemberId: merchantMembers.id,
      merchantStoreMemberId: merchantStoreMembers.id,
    })
    .from(users)
    .leftJoin(userAccounts, eq(users.id, userAccounts.userId))
    .leftJoin(providerMembers, eq(users.id, providerMembers.userId))
    .leftJoin(merchantMembers, eq(users.id, merchantMembers.userId))
    .leftJoin(merchantStoreMembers, eq(users.id, merchantStoreMembers.userId))
    .where(eq(users.email, email))
    .limit(1);

  // 移行先のユーザーが取得できた場合、移行しても問題ないかどうかを確認する
  if (targetUser) {
    if (
      targetUser.userAccountId ||
      targetUser.providerMemberId ||
      targetUser.merchantMemberId ||
      targetUser.merchantStoreMemberId
    ) {
      return false;
    }
  }

  return true;
}

/** @ignore */
function sendChangeMail({
  newEmail,
  userName,
  authUrl,
  authExpiresAt,
}: {
  newEmail: string;
  userName: string;
  authUrl: string;
  authExpiresAt: Date;
}) {
  // 開発時はログを出力する
  if (isDevelopment) {
    console.debug("\n--------");
    console.debug("【Change Email】\n", {
      newEmail,
      userName,
      url: authUrl,
    });
    console.debug("--------\n");
    return;
  }

  // メール送信処理
  after(async () => {
    await sendMail({
      sendTo: [newEmail],
      subject: `【${siteConfig.name}】メールアドレスの変更について`,
      type: "react",
      react: MailChangeEmail({
        name: userName,
        newEmail,
        authUrl,
        authExpiresAt,
      }),
    });
  });
}

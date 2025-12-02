import { siteConfig } from "@/app/_config/site-config";
import { getProviderAlert } from "@/core/lib/alert/get-provider-alert";
import { DateTime } from "@/core/lib/date";
import { logger } from "@/core/lib/logger";
import { sendMail } from "@/core/lib/mail/send-mail";
import { isProduction } from "@/core/lib/utils/process";
import {
  ActiveStatusEnum,
  db,
  providerAlerts,
  providerCardStocks,
  providerMembers,
} from "@/db";
import { ProviderMemberRoleEnum } from "@/db/enum";
import ProviderCardStockAlertedEmail from "@/emails/user/provider-card-stock-alerted";
import { and, count, eq } from "drizzle-orm";
import { defaultCardStockAlert } from "./config";

/**
 * カードの残り枚数が閾値をした待った場合に通知する。
 */
export async function alertCardStock() {
  // 残り枚数を取得
  const [{ value: stock }] = await db
    .select({ value: count() })
    .from(providerCardStocks)
    .where(
      and(
        eq(providerCardStocks.deleted, false),
        eq(providerCardStocks.invalid, false),
        eq(providerCardStocks.activated, false),
      ),
    );

  // 閾値を取得
  const alertSetting = await getProviderAlert();
  const threshold = alertSetting?.cardStock ?? defaultCardStockAlert;

  // 自治体管理者のメールアドレス一覧を取得
  const adminEmails = await db.query.providerMembers
    .findMany({
      columns: { id: true },
      with: { user: { columns: { email: true } } },
      where: and(
        eq(providerMembers.status, ActiveStatusEnum.ACTIVE), // ステータスが有効
        eq(providerMembers.role, ProviderMemberRoleEnum.ADMIN), // 自治体管理者
      ),
    })
    .then((admins) => admins.map((admin) => admin.user.email))
    .then((adminEmails) => adminEmails.filter((email) => email !== null));

  // 最後にアラート通知した日時が、1週間以内であれば通知しない。
  const notified =
    alertSetting?.lastNotifiedAt &&
    DateTime.now().diff(
      DateTime.fromJSDate(alertSetting.lastNotifiedAt),
      "week",
    ).weeks < 1;

  // 残数が閾値を等しいか下回るかして、かつ、通知済みでない場合に通知する
  if (adminEmails.length === 0) {
    // 通知先のメールアドレスが設定されていないときはメール送信しない
    logger.info("No notification email is set. Skip sending email.");
  } else if (stock <= threshold && !notified) {
    const title = `【${siteConfig.name}】カード在庫の残りが少なくなりました`;
    // メールの件名(Backlogの課題の件名)
    const subject = isProduction ? title : `【テスト環境】${title}`;

    await sendMail({
      sendTo: adminEmails,
      subject,
      type: "react",
      react: ProviderCardStockAlertedEmail({
        cardStockUrl: `${process.env.NEXT_PUBLIC_APP_URL}/provider/card-stock`,
      }),
    });

    // 全ての通知日時をDBに更新
    await db.update(providerAlerts).set({
      lastNotifiedAt: new Date(),
    });
  }
}

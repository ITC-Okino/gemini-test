import { opGiftConfig } from "@/app/_config/op-gift/config";
import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import { logger } from "@/core/lib/logger";
import { sendMail } from "@/core/lib/mail/send-mail";
import { isProduction } from "@/core/lib/utils/process";
import {
  ActiveStatusEnum,
  db,
  pointRewardOPGiftAlerts,
  pointRewardOPGiftCardStocks,
  pointRewards,
  providerMembers,
} from "@/db";
import { ProviderMemberRoleEnum } from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import OPGiftCardStockAlertedEmail from "@/emails/user/op-gift-card-stock-alerted";
import { and, count, eq } from "drizzle-orm";

/**
 * OPギフトコードの残り枚数が閾値を下回った場合に通知する。
 * 商品ごとにチェックを行う。
 */
export async function alertOPGiftCardStock() {
  // OPギフト商品一覧を取得
  const opGiftRewards = await db
    .select({
      id: pointRewards.id,
      name: pointRewards.name,
    })
    .from(pointRewards)
    .where(eq(pointRewards.category, PointRewardCategoryEnum.OP_GIFT));

  if (opGiftRewards.length === 0) {
    logger.info("No OP Gift rewards found. Skip alert check.");
    return;
  }

  // 自治体管理者のメールアドレス一覧を取得
  const adminEmails = await db.query.providerMembers
    .findMany({
      columns: { id: true },
      with: { user: { columns: { email: true } } },
      where: and(
        eq(providerMembers.status, ActiveStatusEnum.ACTIVE),
        eq(providerMembers.role, ProviderMemberRoleEnum.ADMIN),
      ),
    })
    .then((admins) => admins.map((admin) => admin.user.email))
    .then((emails) => emails.filter((email) => email !== null));

  if (adminEmails.length === 0) {
    logger.info("No notification email is set. Skip sending email.");
    return;
  }

  // 商品ごとにチェック
  for (const reward of opGiftRewards) {
    await checkAndAlertForReward(reward, adminEmails);
  }
}

/**
 * 商品ごとのアラートチェックと通知
 */
async function checkAndAlertForReward(
  reward: { id: string; name: string },
  adminEmails: string[],
) {
  // 残り枚数を取得
  const [{ value: stock }] = await db
    .select({ value: count() })
    .from(pointRewardOPGiftCardStocks)
    .where(
      and(
        eq(pointRewardOPGiftCardStocks.pointRewardId, reward.id),
        eq(pointRewardOPGiftCardStocks.deleted, false),
        eq(pointRewardOPGiftCardStocks.activated, false),
      ),
    );

  // アラート設定を取得
  const alertSetting = await db
    .select({
      id: pointRewardOPGiftAlerts.id,
      alertThreshold: pointRewardOPGiftAlerts.alertThreshold,
      lastNotifiedAt: pointRewardOPGiftAlerts.lastNotifiedAt,
    })
    .from(pointRewardOPGiftAlerts)
    .where(eq(pointRewardOPGiftAlerts.pointRewardId, reward.id))
    .get();

  const threshold =
    alertSetting?.alertThreshold ?? opGiftConfig.defaultStockAlertThreshold;

  // 最後にアラート通知した日時が、1週間以内であれば通知しない
  const notified =
    alertSetting?.lastNotifiedAt &&
    DateTime.now().diff(
      DateTime.fromJSDate(alertSetting.lastNotifiedAt),
      "week",
    ).weeks < 1;

  // 残数が閾値を等しいか下回るかして、かつ、通知済みでない場合に通知する
  if (stock <= threshold && !notified) {
    const title = `【${siteConfig.name}】OPギフトコード在庫の残りが少なくなりました`;
    const subject = isProduction ? title : `【テスト環境】${title}`;

    const cardStockUrl = `${process.env.NEXT_PUBLIC_APP_URL}/provider/point/op-gift/${reward.id}/card-stock`;

    await sendMail({
      sendTo: adminEmails,
      subject,
      type: "react",
      react: OPGiftCardStockAlertedEmail({
        cardStockUrl,
      }),
    });

    // 通知日時をDBに更新（upsert）
    if (alertSetting?.id) {
      await db
        .update(pointRewardOPGiftAlerts)
        .set({ lastNotifiedAt: new Date() })
        .where(eq(pointRewardOPGiftAlerts.id, alertSetting.id));
    } else {
      // アラート設定がない場合は作成
      await db.insert(pointRewardOPGiftAlerts).values({
        pointRewardId: reward.id,
        alertThreshold: opGiftConfig.defaultStockAlertThreshold,
        lastNotifiedAt: new Date(),
      });
    }

    logger.info(`OP Gift card stock alert sent for reward: ${reward.name}`);
  }
}

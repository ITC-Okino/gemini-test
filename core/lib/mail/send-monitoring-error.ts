import { siteConfig } from "@/app/_config/site-config";
import GeneralEmail from "@/emails/user/general";
import { isDevelopment, isProduction } from "../utils/process";
import { sendMail } from "./send-mail";

/**
 * モニタリング担当者にFatalなエラーを通知するj
 */
export async function sendMonitoringError(props: {
  linkUrl?: string;
  title: string;
  description?: string;
}) {
  // メール通知送信
  const monitoringEmails = process.env.MONITORING_EMAILS?.split(",") ?? [];
  const monitoringUrl = props.linkUrl
    ? `${process.env.NEXT_PUBLIC_APP_URL}${props.linkUrl}`
    : `${process.env.NEXT_PUBLIC_APP_URL}`;

  if (isDevelopment) {
    console.debug({
      sendTo: monitoringEmails,
      subject: `【${siteConfig.name}】モニタリングエラー`,

      description: props.description,
      title: isProduction ? props.title : `【テスト環境】${props.title}`,
      url: monitoringUrl,
    });
  }

  await sendMail({
    sendTo: monitoringEmails,
    subject: `【${siteConfig.name}】モニタリングエラー`,
    type: "react",
    react: GeneralEmail({
      description: props.description,
      title: isProduction ? props.title : `【テスト環境】${props.title}`,
      linkTitle: "モニタリング画面",
      url: monitoringUrl,
    }),
  });
}

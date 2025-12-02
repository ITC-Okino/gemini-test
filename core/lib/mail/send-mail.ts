import retry from "async-retry";
import { type ErrorResponse, Resend } from "resend";
import { UnexpectedError } from "../exceptions";
import { logger } from "../logger";
import { isCI, isDevelopment, isTest } from "../utils/process";

const resend =
  process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== ""
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

type Props = {
  sendTo: string[];
  subject: string;
} & (
  | {
      type: "react";
      react: React.ReactElement | React.ReactNode;
    }
  | {
      type: "text";
      text: string;
    }
  | {
      type: "html";
      html: string;
    }
);

/**
 * アララメッセージ経由でメールを送信する。
 * 送信失敗時はfalse、送信成功時はtrueを返す。
 *
 * レート制限(429)やサーバーエラー(5xx)の場合は最大3回まで再試行する。
 * 再試行の間隔は指数バックオフで、1秒から開始して最大5秒まで。
 *
 * @param props
 * @returns
 */
export const sendMail = async (props: Props) => {
  // 環境変数が設定されていなければ、メール送信をスキップする。
  if (!resend || !process.env.RESEND_MAIL_SEND_FROM) {
    logger.info(
      `Skip mail send. sendTo: ${props.sendTo}, subject: ${props.subject}, contents: ${props.type}`,
    );
    return true;
  }

  try {
    const result = await retry(
      async (bail) => {
        try {
          // HTMLの1行が長いとエラーになるので、閉じタグと閉じテキストの後に改行を入れる
          const data =
            props.type === "react" && props.react
              ? // reactテンプレートで送信
                await resend.emails.send({
                  from: process.env.RESEND_MAIL_SEND_FROM,
                  to: props.sendTo,
                  subject: props.subject,
                  react: props.react,
                })
              : props.type === "html" && props.html
                ? // htmlメールで送信
                  await resend.emails.send({
                    from: process.env.RESEND_MAIL_SEND_FROM,
                    to: props.sendTo,
                    subject: props.subject,
                    html: props.html,
                  })
                : props.type === "text" && props.text
                  ? // テキストメールで送信
                    await resend.emails.send({
                      from: process.env.RESEND_MAIL_SEND_FROM,
                      to: props.sendTo,
                      subject: props.subject,
                      text: props.text,
                    })
                  : null;

          if (!data) {
            bail(new UnexpectedError("Failed to send mail. No data returned"));
            return false;
          }

          // メール送信に失敗した場合はエラーをスロー（エラーをスローするとリトライが行われる）
          if (data.error) {
            throw new ResendError(data.error);
          }

          logger.info("Mail sent.", {
            subject: props.subject,
            type: props.type,
            data: data.data,
          });
          return true;
        } catch (error) {
          // リトライ可能なエラーの場合は再スロー
          if (error instanceof ResendError) {
            if (
              error.name === "rate_limit_exceeded" ||
              error.name === "application_error" ||
              error.name === "internal_server_error"
            ) {
              throw error;
            }
          }

          // 予期せぬエラーの場合はリトライしない
          bail(new Error("Unexpected error"));
          return false;
        }
      },
      {
        // 最大3回まで再試行
        retries: 3,
        // 再試行の間隔を指数的に増やす係数
        factor: 2,
        // 最初の再試行までの待機時間(ミリ秒)
        minTimeout: isDevelopment || isTest || isCI ? 20 : 2000,
        // 再試行の最大待機時間(ミリ秒)
        maxTimeout: isDevelopment || isTest || isCI ? 80 : 8000,
        // 再試行の度に呼び出されるコールバック
        onRetry: (error, attempt) => {
          const message =
            error instanceof Error ? error.message : "Unexpected error";
          logger.warn(`メール送信の再試行 (${attempt}/3): ${message}`);
        },
      },
    );

    return result;
  } catch (error) {
    //
    logger.error(
      "Failed to send mail.",
      // React Emailのメールの本文をログに出力すると純粋なObjectではないのでエラーになってしまう。
      // また、メール本文はテキストサイズが大きくなるので、ログに出力しないことが望ましい。
      {
        sendTo: props.sendTo,
        subject: props.subject,
        type: props.type,
      },
      error as Error,
    );
    return false;
  }
};

/**
 * Resend のエラー。
 */
class ResendError extends Error {
  name: string;
  message: string;

  static {
    ResendError.prototype.name = "ResendError";
  }

  constructor(props: ErrorResponse) {
    super(props.message);
    this.name = props.name;
    this.message = props.message;
  }
}

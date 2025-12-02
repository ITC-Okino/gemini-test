import { verifySignatureAppRouter } from "@upstash/qstash/nextjs";

/**
 * QStash リクエストを定義する関数
 *
 * @see {@link https://upstash.com/docs/qstash/quickstarts/vercel-nextjs#quickstart}
 */
export function defineQstashAppRouter(
  handler: Parameters<typeof verifySignatureAppRouter>[0],
) {
  return verifySignatureAppRouter(handler, {
    currentSigningKey: process.env.QSTASH_CURRENT_SIGNING_KEY,
    nextSigningKey: process.env.QSTASH_NEXT_SIGNING_KEY,
  });
}

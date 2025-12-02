import { Client } from "@upstash/qstash";

/**
 * QStash への操作を行うクライアント。
 *
 * @see {@link https://upstash.com/docs/qstash/quickstarts/vercel-nextjs#quickstart}
 */
export const qstash = new Client({
  token: process.env.QSTASH_TOKEN,
});

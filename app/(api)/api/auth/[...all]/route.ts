import { auth } from "@/core/lib/auth/provider";
import { toNextJsHandler } from "better-auth/next-js";

/**
 * 認証ルート。
 */
export const { GET, POST } = toNextJsHandler(auth.handler);

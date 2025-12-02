import "@/core/lib/server-only";

import { forbidden } from "next/navigation";
import { cache } from "react";
import { getAuth } from "../provider";
import { fetchSessionUser } from "./session";

/**
 * 実行時の認証情報を用いてユーザーを取得する関数のオプション。
 */
export type GetCurrentUserOptions = {
  cache?: boolean;
};

/** @ignore */
async function _getCurrentUser(options: GetCurrentUserOptions = {}) {
  const auth = await getAuth(options);

  // 認証情報がない場合は null を返す
  if (!auth) {
    return null;
  }

  // ユーザーを取得する
  return fetchSessionUser({ email: auth.user.email });
}

/** @ignore */
const _getCurrentUserWithCache = cache(() => _getCurrentUser({ cache: true }));

/**
 * 実行時の認証情報を用いてユーザーを取得する。
 */
export function getCurrentUser(options: GetCurrentUserOptions = {}) {
  return options.cache !== false
    ? _getCurrentUserWithCache()
    : _getCurrentUser({ ...options, cache: false });
}

/**
 * 実行時の認証情報を用いてユーザーを取得する。\
 * ユーザーが存在しない場合は例外をスローする。
 */
export async function checkCurrentUser(options?: GetCurrentUserOptions) {
  const user = await getCurrentUser(options);

  if (!user) {
    forbidden();
  }

  return user;
}

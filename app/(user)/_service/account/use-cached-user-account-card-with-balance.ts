import { mutate } from "swr";
import useSWRImmutable from "swr/immutable";
import { getUserAccountCardWithBalanceAction } from "./get-user-account-card-with-balance-action";

export const userAccountCardWithBalanceCacheKey =
  "user-account-card-with-balance";

/**
 * キャッシュしてあるユーザーの残高を取得する
 */
export function useCachedUserAccountCardBalance() {
  return useSWRImmutable(
    userAccountCardWithBalanceCacheKey,
    () =>
      getUserAccountCardWithBalanceAction()
        .then((result) => (result.ok ? result.data?.balance || null : null))
        .catch(() => null),
    { /** 1時間キャッシュ */ refreshInterval: 3600000 },
  );
}

/**
 * ユーザーの残高が更新された時にキャッシュを更新する
 */
export function refreshUserAccountCardBalanceCache() {
  return mutate(userAccountCardWithBalanceCacheKey, undefined, {
    revalidate: false,
  });
}

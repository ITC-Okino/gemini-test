import type { CheckAccessProps } from "./check-user-access";
import { isSuperUser } from "./utils";

/**
 * スーパーユーザーがアクセスできるかをチェックし、アクセスできない場合はエラーメッセージを返す。
 */
export function getSuperUserAccessError(props: CheckAccessProps<"super">) {
  return isSuperUser(props.user)
    ? null
    : "スーパーユーザーのみアクセス可能です。";
}

/**
 * スーパーユーザーがアクセスできるかをチェックする。
 */
export function canSuperUserAccess(props: CheckAccessProps<"super">) {
  return !getSuperUserAccessError(props);
}

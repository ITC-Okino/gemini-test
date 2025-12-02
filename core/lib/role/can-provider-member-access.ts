import { ActiveStatusEnum } from "@/db";
import type { CheckAccessProps } from "./check-user-access";

/**
 * ユーザーが自治体へアクセスできるかをチェックするし、アクセスできない場合はエラーメッセージを返す。
 */
export function getProviderMemberAccessError({
  role,
  user,
  mode,
  accessType,
}: CheckAccessProps<"provider">) {
  const providerMember = user.providerMember;
  const providerMemberRole = providerMember?.role;

  // ProviderMember が存在しており、ステータスが ACTIVE であればアクセス可能
  let canAccess =
    !!providerMemberRole && providerMember.status === ActiveStatusEnum.ACTIVE;

  // (accessType が指定されていない もしくは "provider" の場合）かつ (role に文字列が代入されている場合)
  const shouldCheckRole = (!accessType || accessType === "provider") && !!role;

  // (role のチェックが必要) かつ (チェック対象が ADMIN である場合) かつ (providerMemberRole が ADMIN でない場合)
  if (shouldCheckRole && role === "ADMIN" && providerMemberRole !== "ADMIN") {
    canAccess = false;
  }

  // 編集可能かどうかのチェックであれば MEMBER の場合はアクセス不可とする
  if (mode === "mutation" && providerMemberRole !== "ADMIN") {
    canAccess = false;
  }

  // Member のチェック
  // NOTE: メンバーの最低権限は MEMBER であるため、MEMBER のチェックはスキップ

  // アクセス可能なら null を返す
  if (canAccess) {
    return null;
  }

  if (role === "ADMIN") {
    return "自治体管理者のみアクセス可能です。";
  }

  if (role === "MEMBER") {
    return "自治体担当者のみアクセス可能です。";
  }

  return "自治体管理者または自治体担当者のみアクセス可能です。";
}

/**
 * ユーザーが自治体へアクセスできるかをチェックする。
 */
export function canProviderMemberAccess(props: CheckAccessProps<"provider">) {
  return !getProviderMemberAccessError(props);
}

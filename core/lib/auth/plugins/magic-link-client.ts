/** マジックリンクの種別 */
export type MagicLinkType =
  | MagicLinkLoginType // login
  | MagicLinkInvitationType; // invitation

/** マジックリンクの種別 (login) */
export type MagicLinkLoginType =
  | "login:user"
  | "login:provider"
  | "login:merchant"
  | "login:merchant-store";

/** マジックリンクの種別 (invitation) */
export type MagicLinkInvitationType =
  | "invitation:provider"
  | "invitation:merchant"
  | "invitation:merchant-store";

/**
 * マジックリンクの有効期限。（秒）
 */
export const magicLinkExpiresIn = 300;

/**
 * マジックリンクの種別を定義する。
 */
export function defineMagicLinkQuery(
  query:
    | {
        type: MagicLinkLoginType;
        inviteesName?: undefined;
      }
    | {
        type: MagicLinkInvitationType;
        inviteesName: string;
      },
) {
  return query;
}

/**
 * 招待マジックリンクの種別かどうかを判定する。
 */
export function isInvitationMagicLinkType(
  type: string,
): type is MagicLinkInvitationType {
  const _type = type as MagicLinkInvitationType;
  return (
    _type === "invitation:provider" ||
    _type === "invitation:merchant" ||
    _type === "invitation:merchant-store"
  );
}

/**
 * ログインマジックリンクの種別かどうかを判定する。
 */
export function isLoginMagicLinkType(type: string): type is MagicLinkLoginType {
  const _type = type as MagicLinkLoginType;
  return (
    _type === "login:user" ||
    _type === "login:provider" ||
    _type === "login:merchant" ||
    _type === "login:merchant-store"
  );
}

import type { ProviderMemberRole } from "@/db/schema/provider.enum";
import { forbidden } from "next/navigation";
import type { SessionUser } from "../auth/user/session";
import { getMerchantMemberAccessError } from "./can-merchant-member-access";
import { getMerchantStoreMemberAccessError } from "./can-merchant-store-member-access";
import { getProviderMemberAccessError } from "./can-provider-member-access";
import { getSuperUserAccessError } from "./can-super-user-access";

/**
 * ユーザーのアクセス権をチェックする関数の入力値の型設定。
 */
export interface CheckUserAccessConfig {
  super: {
    role?: undefined;
  };
  provider: {
    role?: ProviderMemberRole;
  };
  merchant: {
    role: "ADMIN";
    merchantId: string;
  };
  "merchant-store": {
    role: "MEMBER";
    merchantId: string;
    merchantStoreId: string;
  };
}

/**
 * ユーザーのアクセス権をチェックする関数で必須となる入力値の型設定。
 */
export interface CheckUserAccessRequiredConfig<
  ReturnType extends CheckUserAccessReturnType = CheckUserAccessReturnType,
> {
  user: SessionUser;
  mode?: "auth" | "mutation";
  returnType?: ReturnType;
}

/**
 * ユーザーのアクセス権をチェックする関数で必須となる入力値の型設定。
 */
export type CheckUserAccessProps<
  Type extends CheckUserAccessType = CheckUserAccessType,
  ReturnType extends CheckUserAccessReturnType = CheckUserAccessReturnType,
> = CheckUserAccessConfig[Type] & CheckUserAccessRequiredConfig<ReturnType>;

/**
 * ユーザーのアクセス権をチェックする関数の入力値の型設定。
 */
export type CheckAccessProps<
  Type extends CheckUserAccessType = CheckUserAccessType,
  ReturnType extends CheckUserAccessReturnType = CheckUserAccessReturnType,
> = CheckUserAccessProps<Type, ReturnType> & {
  accessType?: CheckUserAccessType;
};

/**
 * ユーザーのアクセス権をチェックする関数で確認できる種類の型。
 */
export type CheckUserAccessType = keyof CheckUserAccessConfig;

/**
 * ユーザーのアクセス権をチェックする関数で確認できる役割の型。
 */
export type CheckUserAccessRole =
  CheckUserAccessConfig[CheckUserAccessType]["role"];

/**
 * ユーザーのアクセス権をチェックする関数の戻り値の型。
 *
 * - error:   エラーメッセージを返す
 * - boolean: 結果を真偽値で返す
 * - never:   戻り値を返さない（エラーをスローする）
 *
 * @default "never"
 */
export type CheckUserAccessReturnType = "error" | "boolean" | "never";

/** ユーザーのアクセス権をチェックする関数の戻り値を推測する型。 */
export type InferCheckUserAccessReturns<
  ReturnType extends CheckUserAccessReturnType,
> = ReturnType extends "error"
  ? string | null
  : ReturnType extends "boolean"
    ? boolean
    : undefined;

/**
 * ユーザーのアクセス権のヒエラルキーと権限チェックの関数を設定する。
 */
export const checkUserAccessHierarchies = [
  ["super", getSuperUserAccessError],
  ["provider", getProviderMemberAccessError],
  ["merchant", getMerchantMemberAccessError],
  ["merchant-store", getMerchantStoreMemberAccessError],
] as [CheckUserAccessType, (props: CheckAccessProps) => string | null][];

/**
 * ユーザーにアクセス権があるかをチェックする関数。
 *
 * @example スーパーユーザーまたは、その上位権限を持つユーザーのみアクセスを許可する場合
 * ```ts
 *  checkUserAccess("super");
 * ```
 *
 * @example 自治体管理者または、その上位権限を持つユーザーのみアクセスを許可する場合
 * ```ts
 *  checkUserAccess("provider", {
 *    role: "ADMIN",
 *    user: { ... },
 * 　　providerId: "provider-id",
 *  });
 * ```
 *
 * @example 自治体担当者または、その上位権限を持つユーザーのみアクセスを許可する場合
 * ```ts
 *  checkUserAccess("provider", {
 *    role: "MEMBER",
 *    user: { ... },
 * 　　providerId: "provider-id",
 *  });
 * ```
 *
 * @example 加盟店管理者または、その上位権限を持つユーザーのみアクセスを許可する場合
 * ```ts
 *  checkUserAccess("merchant", {
 *    role: "ADMIN",
 *    user: { ... },
 * 　　providerId: "provider-id",
 *    merchantId: "merchant-id",
 *  });
 * ```
 *
 * @example 戻り値をエラーメッセージで取得する場合
 * ```ts
 *  const errorMessage = checkUserAccess("mirai", {
 *    role: "ADMIN"
 *    returnType: "errors"
 *  });
 * ```
 *
 * @example 戻り値を真偽値で取得する場合
 * ```ts
 *  const canAccess = checkUserAccess("mirai", {
 *    role: "ADMIN"
 *    returnType: "boolean"
 *  });
 * ```
 *
 * @see {@link https://www.notion.so/773f6c86dcd0447ebcc047573b9b6e6e} 権限一覧
 * @see {@link https://www.notion.so/11a0a7bae69e806f967cc9ad50883149} 権限の上位権限まとめ
 */
export function checkUserAccess<
  AccessType extends CheckUserAccessType,
  ReturnType extends CheckUserAccessReturnType,
>(accessType: AccessType, props: CheckUserAccessProps<AccessType, ReturnType>) {
  // 上位権限を持つかどうかを確認するために、config の階層を取得
  const hierarchies = checkUserAccessHierarchies;

  // 返却予定のエラーメッセージ
  let errorMessage: string | null = null;

  // ユーザーの権限を上位権限から順番にチェック
  for (let i = 0, length = hierarchies.length; i < length; i++) {
    const [type, check] = hierarchies[i];

    // 引数で指定された Type の権限チェックかどうか
    const isCurrentType = type === accessType;

    // 権限チェックをする（role は isCurrentType のチェックにのみ考慮する）
    errorMessage = check({ ...props, accessType });

    // エラーが発生しなかった場合、もしくは、引数で指定された Type の権限チェックの場合は終了
    if (!errorMessage || isCurrentType) {
      break;
    }
  }

  type Returns = InferCheckUserAccessReturns<ReturnType>;
  switch (props.returnType) {
    case "error":
      // エラーメッセージを返す
      return errorMessage as Returns;

    case "boolean":
      // 真偽値を返す
      return !errorMessage as Returns;

    default: {
      // エラーが存在する場合は ForbiddenError をスロー
      if (!errorMessage) return undefined as Returns;
      forbidden();
    }
  }
}

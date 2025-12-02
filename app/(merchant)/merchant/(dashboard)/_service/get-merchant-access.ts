import type { SessionUser } from "@/core/lib/auth/user/session";
import { canProviderMemberAccess } from "@/core/lib/role/can-provider-member-access";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { isSuperUser } from "@/core/lib/role/utils";
import { forbidden } from "next/navigation";

type GetMerchantUserAccessProps = {
  user: SessionUser;
  merchantId: string;
  type: "edit" | "create" | "toggleMerchantStatus";
};

/**
 * [概要]
 * 加盟店メンバーのミューテーションのアクセス権限を取得する
 */
export function getMerchantMutationAccess({
  user,
  merchantId,
  type,
}: GetMerchantUserAccessProps) {
  const merchantStatus = user.merchantMember?.merchant.status;
  const canMerchantAccess = checkUserAccess("merchant", {
    role: "ADMIN",
    mode: "mutation",
    user,
    merchantId,
    returnType: "boolean",
  });

  // ユーザーが加盟店の上位権限じゃない場合は、false を返す
  if (!canMerchantAccess) {
    return false;
  }

  // 権限の判定
  switch (type) {
    case "edit": {
      return (
        merchantStatus === "ACTIVE" ||
        isSuperUser(user) ||
        canProviderMemberAccess({ user })
      );
    }

    case "create": {
      return (
        merchantStatus === "ACTIVE" ||
        isSuperUser(user) ||
        canProviderMemberAccess({ user })
      );
    }

    case "toggleMerchantStatus": {
      return isSuperUser(user) || canProviderMemberAccess({ user });
    }
  }
}

// 戻り値の型
export type GetMerchantMutationAccessType = Awaited<
  ReturnType<typeof getMerchantMutationAccess>
>;

/**
 * 加盟店メンバーのミューテーションの権限をチェックする
 */
export function checkMerchantMutationAccess(props: GetMerchantUserAccessProps) {
  const result = getMerchantMutationAccess(props);

  if (!result) {
    forbidden();
  }
}

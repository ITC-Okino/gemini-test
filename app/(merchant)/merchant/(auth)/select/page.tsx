import { getCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { forbidden, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/**
 * ログイン後にユーザーに応じて遷移するページを選択する
 */
export default async function SelectPage() {
  // 未ログインならログイン画面に遷移
  const user = await getCurrentUser();
  if (!user) {
    redirect("/merchant/login");
  }

  // 自治体担当者以上の権限を持っているかどうか
  const isProviderMemberOrHigher = checkUserAccess("provider", {
    role: "MEMBER",
    user,
    returnType: "boolean",
  });
  if (isProviderMemberOrHigher) {
    redirect("/merchant");
  }

  // 加盟店メンバーで、加盟店が有効ならその加盟店に遷移
  if (user.merchantMember) {
    redirect(`/merchant/${user.merchantMember.merchant.id}`);
  }

  return forbidden();
}

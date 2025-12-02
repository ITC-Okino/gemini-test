import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { isOdakyuOneOPGiftEnabled } from "@/core/lib/utils/process";
import { notFound } from "next/navigation";
import { OPGiftRewardForm } from "./_components/op-gift-reward-form";

/**
 * [概要]
 * 小田急ポイント交換商品新規登録ページ
 */
export default async function NewOPGiftRewardPage() {
  // OPギフト機能が有効でない場合は404を返す
  if (!isOdakyuOneOPGiftEnabled) {
    notFound();
  }

  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
  checkUserAccess("provider", {
    role: "ADMIN",
    user,
  });

  return (
    <DashboardShell>
      <DashboardHeader backToPrev heading="小田急ポイント新規登録" />
      <OPGiftRewardForm />
    </DashboardShell>
  );
}

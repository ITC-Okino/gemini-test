import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import ActivateForm from "./_components/activate-form";
import ChargeForm from "./_components/charge";
import ChargeCancelForm from "./_components/charge-cancel-form";
import GetBalanceByTokenForm from "./_components/get-balance-by-token-form";
import GetBalanceForm from "./_components/get-balance-form";
import IssueTokenForm from "./_components/issue-token-form";
import ReturnForm from "./_components/return-form";
import type { TestToolValueCardTabValue } from "./_components/test-tool-valuecard-tab";
import TestToolValueCardTab from "./_components/test-tool-valuecard-tab";
import UseForm from "./_components/use-form";

type Props = {
  params: Promise<{
    tab: TestToolValueCardTabValue;
  }>;
};

/**
 * [概要]
 * バリューカードのテスト環境用のツール
 */
export default async function TestToolValueCardPage(props: Props) {
  const params = await props.params;
  const user = await checkCurrentUser();

  checkUserAccess("super", { user });

  return (
    <DashboardShell>
      <DashboardHeader
        backToPrev={false}
        heading="テスト用ツール｜バリューカード操作"
      />
      {/* 操作タブ切り替え */}
      <TestToolValueCardTab tab={params.tab} />
      {/* アクティベート */}
      {params.tab === "activate" && <ActivateForm />}
      {/* チャージ */}
      {params.tab === "charge" && <ChargeForm />}
      {/* チャージ取り消し */}
      {params.tab === "charge-cancel" && <ChargeCancelForm />}
      {/* 利用 */}
      {params.tab === "use" && <UseForm />}
      {/* 返品 */}
      {params.tab === "return" && <ReturnForm />}
      {/* 残高照会 */}
      {params.tab === "get-balance" && <GetBalanceForm />}
      {/* トークンによる残高照会 */}
      {params.tab === "get-balance-token" && <GetBalanceByTokenForm />}
      {/* トークン発行 */}
      {params.tab === "issue-token" && <IssueTokenForm />}
    </DashboardShell>
  );
}

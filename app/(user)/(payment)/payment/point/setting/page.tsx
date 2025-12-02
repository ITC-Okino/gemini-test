import Subheader from "@/app/(user)/_components/subheader";
import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { DashboardShell } from "@/core/components/shell";
import PointUsagePreferenceSelectorCards from "./_components/point-usage-preference-selector-cards";

/**
 * [概要]
 * ポイントページトップ
 *
 * [詳細]
 * - ポイントの累計表示
 */
export default async function Page() {
  const user = await checkUserWithAccount();

  return (
    <DashboardShell>
      <Subheader title="ポイント" backButton className="gap-6" />
      <PointUsagePreferenceSelectorCards
        selected={user.userAccount.pointUsagePreference}
      />
    </DashboardShell>
  );
}

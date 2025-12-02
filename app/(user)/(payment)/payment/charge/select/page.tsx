import Subheader from "@/app/(store)/store/_components/sub-header";
import { DashboardShell } from "@/core/components/shell";
import { Table, TableBody } from "@/core/components/ui/table";
import { formatCardVolume } from "@/core/lib/coupon-system/utils/format-balance";
import { getUserAccountCardWithBalance } from "../../../../_service/account/get-user-account-card-with-balance";
import { PaymentChargeStoreLink } from "../_components/payment-charge-store-link";
import { ChargeRow } from "./_components/charge-row";

/**
 * [概要]
 * チャージ方法選択ページ
 *
 * [詳細]
 * - 現金チャージ
 * - カード残高の移行
 * - チャージできる店を探す
 */
export default async function Page() {
  // カード番号と残高を取得
  const card = await getUserAccountCardWithBalance().catch(() => null);

  return (
    <DashboardShell className="gap-6">
      <Subheader title="チャージ方法選択" backButton />

      <div className="flex flex-col items-center justify-center gap-6 p-3">
        <div className="flex w-full items-center justify-between">
          <p className="text-base">現在の残高</p>
          <p className="text-base">
            <span className="mr-1 font-bold text-xl">
              {formatCardVolume({
                volume: card?.balance.result.valueBalance,
                expiredAt: card?.balance.expired?.valueExpire,
              })}
            </span>
            <span>円</span>
          </p>
        </div>

        <div className="w-full rounded-xl border bg-background">
          <Table className="w-full overflow-auto font-bold">
            <TableBody>
              <ChargeRow title="現金チャージ" method="charge" isLast />

              {/** TODO: カード残高を移行の実装 */}
              {/* <ChargeRow title="カード残高を移行" method="transfer" /> */}
            </TableBody>
          </Table>
        </div>

        <PaymentChargeStoreLink />
      </div>
    </DashboardShell>
  );
}

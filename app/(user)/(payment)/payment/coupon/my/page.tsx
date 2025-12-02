import Subheader from "@/app/(user)/_components/subheader";
import { DashboardShell } from "@/core/components/shell";
import { CouponList } from "../_components/coupon-list";
import { CouponTab } from "../_components/coupon-tab";
import { listCoupons } from "../_service/list-coupon";

/**
 * [概要]
 * Myクーポン一覧ページ
 */
export default async function Page() {
  const coupons = await listCoupons({ isUsable: false });

  return (
    <DashboardShell className="flex flex-grow flex-col items-stretch gap-2 bg-background">
      {/* ヘッダー */}
      <Subheader title="クーポン" backButton className="relative z-10">
        <CouponTab tab="my" />
      </Subheader>

      {/* クーポン一覧 */}
      <div className="px-4 py-1">
        <CouponList coupons={coupons} />
      </div>
    </DashboardShell>
  );
}

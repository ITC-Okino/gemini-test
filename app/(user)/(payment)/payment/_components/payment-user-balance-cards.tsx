import { isUserCancelScheduled } from "@/app/(user)/_service/account/is-user-cancel-scheduled";
import { siteConfig } from "@/app/_config/site-config";
import { formatCardVolume } from "@/core/lib/coupon-system/utils/format-balance";
import type { PointUsagePreference } from "@/db";
import { getUserAccountCardWithBalance } from "../../../_service/account/get-user-account-card-with-balance";
import PaymentUserBalanceCardPoint from "./payment-user-balance-card-point";
import PaymentUserBalanceCardValue from "./payment-user-balance-card-value";

type Props = {
  pointUsagePreference: PointUsagePreference;
};

/**
 * 決済残高表示カードのコンポーネント。
 */
export default async function PaymentUserBalanceCards({
  pointUsagePreference,
}: Props) {
  const [card, isCancelScheduled] = await Promise.all([
    // 決済残高を取得
    getUserAccountCardWithBalance().catch(() => null),

    // 退会予定かどうか
    isUserCancelScheduled(),
  ]);

  // 決済残高が取得できない場合は表示しない
  if (!card) return null;

  return (
    <div className="flex flex-col gap-3">
      {siteConfig.operationMode === "point" ? null : (
        <PaymentUserBalanceCardValue
          value={formatCardVolume({
            volume: card.balance.result.valueBalance,
            expiredAt: card.balance.expired?.valueExpire,
          })}
          isCancelScheduled={isCancelScheduled}
        />
      )}

      <PaymentUserBalanceCardPoint
        point={formatCardVolume({
          volume: card.balance.result.pointBalance,
          expiredAt: card.balance.expired?.pointExpire,
        })}
        pointUsagePreference={pointUsagePreference}
      />
    </div>
  );
}

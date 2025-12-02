import { createPointRewardPaymentSettlement } from "@/core/lib/coupon-system/payment/transaction";
import { logger } from "@/core/lib/logger";
import { after } from "next/server";

/**
 * 決済精算データ作成処理
 */
export function afterCreatePointRewardPaymentSettlement(
  props: Parameters<typeof createPointRewardPaymentSettlement>[0],
) {
  after(async () => {
    try {
      await createPointRewardPaymentSettlement(props);
    } catch (error) {
      logger.error(
        "ポイント交換商品の決済精算データ作成に失敗しました",
        props,
        error as Error,
      );
    }
  });
}

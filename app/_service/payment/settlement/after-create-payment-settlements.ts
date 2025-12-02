import { createPaymentSettlements } from "@/core/lib/coupon-system/payment/transaction";
import { logger } from "@/core/lib/logger";
import { after } from "next/server";

/**
 * 決済精算データ作成処理
 */
export function afterCreatePaymentSettlements(
  props: Parameters<typeof createPaymentSettlements>[0],
) {
  after(async () => {
    try {
      await createPaymentSettlements(props);
    } catch (error) {
      logger.error("決済精算データ作成に失敗しました", props, error as Error);
    }
  });
}

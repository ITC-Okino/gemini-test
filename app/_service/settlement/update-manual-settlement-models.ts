import { boolean, object, string } from "valibot";

/**
 * 手動精算フラグ更新用のモデル
 */
export const UpdateManualSettlementModel = object({
  id: string(),
  isManual: boolean(),
});

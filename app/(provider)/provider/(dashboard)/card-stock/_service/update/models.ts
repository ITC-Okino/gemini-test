import {
  type InferOutput,
  integer,
  minValue,
  number,
  object,
  pipe,
} from "valibot";

/**
 * カードアラートの閾値を更新するためのモデル
 */
export const SetProviderCardStockAlertModel = object({
  // 正の整数
  cardStock: pipe(
    number(),
    integer("整数で入力してください。"),
    minValue(0, "0以上の数値を入力してください。"),
  ),
});

export type SetProviderCardStockAlertModelType = InferOutput<
  typeof SetProviderCardStockAlertModel
>;

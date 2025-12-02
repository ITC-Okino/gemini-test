import { type InferOutput, object, string } from "valibot";

/**
 * ポイントイベントの申請ステータスを申請中にするためのモデル
 */
export const ApplyPointEventModel = object({
  id: string(),
});

export type ApplyPointEventModelType = InferOutput<typeof ApplyPointEventModel>;

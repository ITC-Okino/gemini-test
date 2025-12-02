import {
  type InferOutput,
  nullish,
  number,
  object,
  optional,
  string,
} from "valibot";

/**
 * ポイントイベントを取得するためのモデル
 */
export const AcquirePointEventModel = object({
  pointEventId: string(),
  latitude: optional(nullish(number())),
  longitude: optional(nullish(number())),
});

export type AcquirePointEventModelType = InferOutput<
  typeof AcquirePointEventModel
>;

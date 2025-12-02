import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import { type InferOutput, enum_, object, string } from "valibot";

/**
 * ポイントイベントを承認するためのモデル
 */
export const ApprovePointEventModel = object({
  pointEventId: string(),
  merchantId: string(),
  applicationStatus: enum_(
    {
      APPROVED: PointEventApplicationStatusEnum.APPROVED,
      REJECTED: PointEventApplicationStatusEnum.REJECTED,
    },
    "承認ステータスを選択してください。",
  ),
});

export type ApprovePointEventModelType = InferOutput<
  typeof ApprovePointEventModel
>;

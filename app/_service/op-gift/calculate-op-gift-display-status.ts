import type {
  PointRewardApplicationStatusType,
  PointRewardStatusType,
} from "@/db/schema/point.enum";
import { PointRewardDisplayStatusEnum } from "@/db/schema/point.enum";
import type { PointRewardDisplayStatusType } from "@/db/schema/point.enum";

/**
 * OPギフト商品の表示用ステータスを計算する
 *
 * @param applicationStatus 承認ステータス (PENDING/REJECTED/APPROVED/null)
 * @param status DB保存されているステータス (ACTIVE or INACTIVE)
 * @param expirationDate 交換終了日
 * @param availableCodeCount 利用可能なコード残数
 * @returns 表示用ステータス (ACTIVE / INACTIVE / EXPIRED / PENDING / REJECTED)
 */
export function calculateOPGiftDisplayStatus(
  applicationStatus: PointRewardApplicationStatusType | null,
  status: PointRewardStatusType,
  expirationDate: Date,
  availableCodeCount: number,
): PointRewardDisplayStatusType {
  // 1. applicationStatusが APPROVED/null 以外の場合は、その値を返す（最優先）
  if (applicationStatus && applicationStatus !== "APPROVED") {
    return applicationStatus as PointRewardDisplayStatusType;
  }

  // 2. 交換終了日を過ぎている → EXPIRED
  if (expirationDate < new Date()) {
    return PointRewardDisplayStatusEnum.EXPIRED;
  }

  // 3. コード残数が0 → INACTIVE
  if (availableCodeCount === 0) {
    return PointRewardDisplayStatusEnum.INACTIVE;
  }

  // 4. DBのstatusがINACTIVE → INACTIVE
  if (status === "INACTIVE") {
    return PointRewardDisplayStatusEnum.INACTIVE;
  }

  // 5. それ以外（status=ACTIVE かつ コード残数あり かつ 交換終了日前） → ACTIVE
  return PointRewardDisplayStatusEnum.ACTIVE;
}

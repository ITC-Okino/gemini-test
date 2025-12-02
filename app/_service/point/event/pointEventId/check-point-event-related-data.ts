"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, payments, pointEventLocations, pointEvents } from "@/db";
import { and, eq, isNull } from "drizzle-orm";

/**
 * [概要]
 * ポイントイベントの関連データが存在するかチェックする
 *
 * [詳細]
 * 以下の関連データが存在するかチェックする
 * - ポイント獲得実績
 *
 * [注意]
 * - where句の条件は、以下のファイルでのwhere句と相関関係があります。
 * - 片方を変更する場合は、もう片方への影響も確認してください。
 * @see {@link app/(provider)/provider/(dashboard)/point/event/[pointEventId]/_service/delete-point-event-action.ts}
 */
export async function checkPointEventRelatedData({
  pointEventId,
  merchantId,
}: {
  pointEventId: string;
  merchantId?: string;
}) {
  const user = await checkCurrentUser();

  if (merchantId) {
    // ユーザーの権限チェック（加盟店管理者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("merchant", {
      role: "ADMIN",
      merchantId,
      user,
    });
  } else {
    // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });
  }

  // ポイントイベントの関連データが存在するかチェック
  const result = await db
    .select({
      id: pointEvents.id,
    })
    .from(pointEvents)
    .leftJoin(payments, eq(pointEvents.id, payments.pointEventId))
    .leftJoin(
      pointEventLocations,
      eq(pointEvents.id, pointEventLocations.pointEventId),
    )
    .where(
      and(
        eq(pointEvents.id, pointEventId),
        isNull(payments.id), // ポイント獲得実績が存在しない
        isNull(pointEventLocations.id), // ポイントイベント位置情報が存在しない
      ),
    )
    .groupBy(pointEvents.id)
    .limit(1)
    .get();

  return {
    hasRelatedData: !result,
  };
}

// 戻り値の型
export type CheckPointEventRelatedDataType = Awaited<
  ReturnType<typeof checkPointEventRelatedData>
>;

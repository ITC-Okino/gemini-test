import { DateTime } from "@/core/lib/date/date";
import { contentsInformation, db } from "@/db";
import type { ContentsStatus } from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";

type UpdateDisplayPeriodParams = {
  id: string;
  status: ContentsStatus;
  priorityPeriod?: number;
};

/**
 * お知らせの表示期間を更新する
 * @param params.id お知らせID
 * @param params.status ステータス
 * @param params.priorityPeriod 優先表示期間（日数）
 * @returns 更新結果
 */
export async function updateDisplayPeriod(params: UpdateDisplayPeriodParams) {
  const now = DateTime.now().toJSDate();

  return await db
    .update(contentsInformation)
    .set({
      ...(params.status === "ACTIVE"
        ? {
            // 公開時の処理
            displayStartAt: now,
            displayEndAt: null,
            // 優先表示期間が設定されている場合
            ...(params.priorityPeriod && params.priorityPeriod > 0
              ? {
                  priorityStartAt: now,
                  priorityEndAt: DateTime.now()
                    .plus({ days: params.priorityPeriod })
                    .toJSDate(),
                }
              : {
                  priorityStartAt: null,
                  priorityEndAt: null,
                }),
          }
        : {
            // 非公開時の処理
            displayEndAt: now,
            // 優先表示期間をリセット
            priorityStartAt: null,
            priorityEndAt: null,
          }),
    })
    .where(eq(contentsInformation.id, params.id));
}

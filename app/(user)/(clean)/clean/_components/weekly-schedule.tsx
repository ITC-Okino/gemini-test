"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/core/components/ui/card";
import { Calendar } from "lucide-react";
import { getWeekSchedule } from "../_utils/get-week-schedule";

export type WeeklyScheduleProps = {
  districtId: string;
};

/**
 * 週間ゴミ収集予定のメインコンポーネント
 * 月曜から金曜までの収集予定を日付と収集ゴミ種別で表示
 */
export function WeeklySchedule({ districtId }: WeeklyScheduleProps) {
  const weekSchedule = getWeekSchedule(districtId);

  return (
    <Card className="p-4">
      <CardHeader className="p-0 pb-4">
        <CardTitle className="flex items-center gap-2 font-bold text-lg">
          <Calendar className="size-6" />
          今週の収集予定
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col divide-y p-0">
        {/* 日別の収集予定を表示 */}
        {weekSchedule.map((day) => (
          <div key={day.date.toISO()} className="py-2 first:pt-0 last:pb-0">
            {/* 日付の表示 */}
            <p className="font-medium text-base leading-6">
              {day.date.toFormat("M'月'd'日'(ccc)")}
            </p>
            {/* 収集ゴミ種別の表示 */}
            <div className="flex flex-wrap gap-2 pt-2">
              {day.collections.length === 0 ? (
                <span className="text-muted-foreground text-sm">収集なし</span>
              ) : (
                day.collections.map((cleanType) => (
                  <span
                    key={cleanType.id}
                    className="rounded-full px-2.5 py-0.5 font-semibold text-xs leading-4"
                    style={{
                      backgroundColor: cleanType.backgroundColor,
                      color: cleanType.textColor,
                    }}
                  >
                    {cleanType.shortName}
                  </span>
                ))
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

"use client";

import { getCalendar } from "@/app/(user)/(clean)/clean/_utils/get-calendar";
import { CLEAN_TYPES } from "@/app/_config/clean-calendar/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/core/components/ui/card";
import { Info, List } from "lucide-react";

export type CycleListProps = {
  districtId: string;
};

/**
 * ゴミ収集サイクル一覧のメインコンポーネント
 * 地区ごとのゴミ収集スケジュールと注意事項を表示
 */
export function CycleList({ districtId }: CycleListProps) {
  const calendar = getCalendar(districtId);
  if (!calendar) return null;

  const { description, cleanSchedule } = calendar;

  return (
    <Card className="p-4">
      <CardHeader className="p-0 pb-4">
        <CardTitle className="flex items-center gap-2 font-bold text-lg">
          <List className="size-6" />
          ごみ・資源物の収集日
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 p-0">
        {/* ゴミ種別ごとの収集スケジュール一覧 */}
        <div className="flex w-full flex-col gap-0">
          {Object.entries(cleanSchedule).map(
            ([key, schedule], index, array) => {
              const cleanType = CLEAN_TYPES[key as keyof typeof CLEAN_TYPES];
              if (!cleanType) return null;

              return (
                <div
                  key={key}
                  className={`flex items-start justify-between py-2 ${
                    index < array.length - 1 ? "border-[#E5E5E5] border-b" : ""
                  }`}
                >
                  {/* ゴミ種別の表示 */}
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-full px-2 py-1 font-semibold text-xs leading-4"
                      style={{
                        backgroundColor: cleanType.backgroundColor,
                        color: cleanType.textColor,
                      }}
                    >
                      {cleanType.name}
                    </span>
                  </div>
                  {/* 収集スケジュールの説明 */}
                  <span className="font-medium text-base text-foreground leading-6">
                    {schedule.description}
                  </span>
                </div>
              );
            },
          )}
        </div>

        {/* 地区特有の注意事項 */}
        <div className="flex items-start gap-2 self-stretch rounded-lg border border-[#E5E5E5] p-3">
          <Info className="size-6" />
          <div className="flex-1">
            <p className="whitespace-pre-line font-medium text-base text-foreground leading-6">
              {description}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

import { getCalendar } from "@/app/(user)/(clean)/clean/_utils/get-calendar";
import Subheader from "@/app/(user)/_components/subheader";
import { buttonVariants } from "@/core/components/ui/button";
import { cn } from "@/core/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CycleList } from "../_components/cycle-list";
import { MonthlyCalendar } from "../_components/monthly-calendar";
import { WeeklySchedule } from "../_components/weekly-schedule";

type Props = {
  params: Promise<{
    districtId: string;
  }>;
};

export default async function Page(props: Props) {
  const { districtId } = await props.params;

  const calendar = getCalendar(districtId);
  if (!calendar) {
    return notFound();
  }

  const { area: areaName, district: districtName } = calendar;

  return (
    <div className="flex flex-col gap-6 bg-muted pb-24">
      {/* ヘッダー部分 */}
      <Subheader title="ゴミカレンダー" backButton="/clean/setting" />
      <div className="flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <h1 className="font-boont-bobold">
            {areaName}／{districtName}
          </h1>
        </div>
        <Link
          href="/clean/setting"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "text-accent-foreground",
          )}
          prefetch={false}
        >
          設定
        </Link>
      </div>

      <div className="flex flex-col gap-4 px-3">
        {/* 今週の収集予定 */}
        <WeeklySchedule districtId={districtId} />

        {/* ゴミカレンダー */}
        <MonthlyCalendar districtId={districtId} />

        {/* ゴミ・資源物の収集日リスト */}
        <CycleList districtId={districtId} />

        {/* ホームに戻るボタン */}
        <div className="px-1 py-4">
          <Link
            href="/home"
            className={cn(buttonVariants({ variant: "secondary" }), "w-full")}
            prefetch={false}
          >
            ホームに戻る
          </Link>
        </div>
      </div>
    </div>
  );
}

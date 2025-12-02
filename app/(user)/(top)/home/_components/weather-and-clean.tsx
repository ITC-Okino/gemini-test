import { siteConfig } from "@/app/_config/site-config";
import { Separator } from "@/core/components/ui/separator";
import { DateTime } from "@/core/lib/date";
import { dateDisplayFn } from "@/core/lib/display-fn";
import { Suspense } from "react";
import { getWeather } from "../_service/get-weather";
import { CleanDisplayWrapper } from "./clean-display-wrapper";

/**
 * 天気表示コンポーネント
 *
 */
async function WeatherDisplay() {
  // 天気情報取得
  const weather = await getWeather();

  return (
    <div className="flex w-full flex-col items-center justify-center gap-3">
      <div className="flex h-11 items-center gap-2">
        {weather?.iconURL && (
          <img
            src={weather?.iconURL}
            alt="天気アイコン"
            className="h-12 w-12"
          />
        )}
        <div>
          {weather?.description && (
            <div className="text-sm">{weather.description}</div>
          )}
          {weather?.temperature && (
            <div className="font-bold text-lg">{weather.temperature}℃</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default async function WeatherAndClean() {
  // 今日の日付
  const today = DateTime.now().startOf("day");
  const todayDayOfWeek = today.toFormat("EEE", { locale: "ja" });
  const isEnabledCleanCalender = !!siteConfig.provider.cleanCalender;

  return (
    <div className="space-y-3 rounded-xl border border-border bg-background p-3">
      <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
        <span>{siteConfig.provider.name}</span>
        <span>{dateDisplayFn(today.toJSDate())}</span>
        <span>({todayDayOfWeek})</span>
      </div>

      <div className="flex min-h-[84px] gap-3">
        {/* ゴミカレンダー */}
        {isEnabledCleanCalender ? <CleanDisplayWrapper /> : null}

        {/* セパレータ */}
        {isEnabledCleanCalender ? (
          <Separator orientation="vertical" className="h-auto shrink-0" />
        ) : null}

        {/* 天気 */}
        <Suspense fallback={<div className="w-full" />}>
          <WeatherDisplay />
        </Suspense>
      </div>
    </div>
  );
}

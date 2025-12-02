"use client";

import { districtIdStore } from "@/app/(user)/(clean)/clean/_utils/clean-calendar-store";
import { getDailyCleanCollection } from "@/app/(user)/(clean)/clean/_utils/get-daily-clean";
import { DateTime } from "@/core/lib/date";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

export default function CleanDisplay() {
  const districtId = districtIdStore.get();

  const todayClean = useMemo(() => {
    return districtId
      ? getDailyCleanCollection(DateTime.now(), districtId)
      : null;
  }, [districtId]);

  return (
    <div className="flex h-auto w-full flex-col items-center gap-3">
      <div className="flex flex-grow flex-col items-center justify-center gap-1 text-center font-bold">
        {!districtId ? (
          <div>収集エリア未設定</div>
        ) : !todayClean?.collections.length ? (
          <div>収集なし</div>
        ) : (
          <div>
            {todayClean.collections.map((g, index) => (
              <div key={index}>{g.name}</div>
            ))}
          </div>
        )}
      </div>

      <Link
        href={districtId ? `/clean/${districtId}` : "/clean/setting"}
        className="flex items-center gap-1 text-xs"
      >
        ゴミカレンダー
        <ChevronRight className="size-3" />
      </Link>
    </div>
  );
}

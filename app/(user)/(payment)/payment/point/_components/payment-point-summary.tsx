"use client";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/core/components/ui/chart";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Cell, Pie, PieChart } from "recharts";
import type { PaymentPointCategorySummaryType } from "../_service/get-payment-point-summary";
import type { ChartCategory } from "../_utils/create-chart-config";

type Props = {
  total: number;
  limitingYear: number;
  yearLimitedTotal: number;
  yearLimitedCategories: PaymentPointCategorySummaryType[];
  yearLimitedChartConfig: ChartConfig;
  yearLimitedChartCategories: ChartCategory[];
  isZeroYearLimitedTotal?: boolean;
};

/**
 * [概要]
 * ユーザーの累計獲得ポイントを表示する。
 */
export default function PaymentPointSummary({
  total,
  limitingYear,
  yearLimitedTotal,
  yearLimitedCategories,
  yearLimitedChartConfig,
  yearLimitedChartCategories,
  isZeroYearLimitedTotal,
}: Props) {
  const yearSearchParams = new URLSearchParams();
  yearSearchParams.set("year", limitingYear.toString());

  return (
    <div className="flex flex-col rounded-xl border bg-background">
      <div className="flex justify-evenly p-2 pb-0">
        <Link
          href="/payment/point/acquired"
          className="flex w-full items-center justify-between p-2"
          prefetch={false}
        >
          <span className="text-muted-foreground">累計獲得ポイント</span>
          <span className="font-semibold text-xl">
            {total.toLocaleString()}
            <span className="ml-1 font-normal text-sm">pt</span>
          </span>
        </Link>
      </div>

      <div className="p-4 pt-2 pb-0">
        <Link
          href={`/payment/point/acquired?${yearSearchParams.toString()}`}
          className="flex items-center justify-between gap-3 rounded-lg border bg-background p-3 font-bold hover:bg-gray-50"
          prefetch={false}
        >
          <div>
            <p className="font-normal text-muted-foreground text-sm">
              {limitingYear}年の獲得ポイント
            </p>
            <p className="mt-1 font-semibold text-lg">
              {yearLimitedTotal.toLocaleString()}
              <span className="ml-2 font-normal text-sm">pt</span>
            </p>
          </div>
          <ChevronRight className="size-4 text-muted-foreground" />
        </Link>
      </div>

      <div className="flex items-center justify-center pr-4">
        <ChartContainer config={yearLimitedChartConfig} className="h-40 w-40">
          <PieChart>
            <Pie
              data={yearLimitedChartCategories}
              startAngle={-270} // デフォルトの基準点が 90° なので -270° 回転させ 0° を基準にする
              endAngle={-630} // startAngle から -360° 回転させる
              innerRadius="40%"
              dataKey="value"
            >
              {yearLimitedChartCategories.map((value) => (
                <Cell key={value.id} fill={value.color} />
              ))}
            </Pie>

            {!isZeroYearLimitedTotal ? (
              <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
            ) : null}
          </PieChart>
        </ChartContainer>

        {/* ポイントカテゴリ別獲得ポイント */}
        <div className="pt-6 pb-4">
          <div className="flex flex-col gap-3">
            {yearLimitedCategories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="h-4 w-4 flex-shrink-0 rounded"
                    style={{
                      backgroundColor: yearLimitedChartCategories.find(
                        (c) => c.id === category.id,
                      )?.color,
                    }}
                  />
                  <span className="break-words">{category.name}</span>
                </div>
                <span>
                  <span className="font-bold">
                    {category.total.toLocaleString()}
                  </span>
                  <span className="ml-1">pt</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

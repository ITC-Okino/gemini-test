"use client";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/core/components/ui/chart";
import { Cell, Label, Pie, PieChart, ResponsiveContainer } from "recharts";
import type { PaymentPointCategorySummaryType } from "../../_service/get-payment-point-summary";
import type { ChartCategory } from "../../_utils/create-chart-config";

type Props = {
  total: number;
  categories: PaymentPointCategorySummaryType[];
  chartConfig: ChartConfig;
  chartCategories: ChartCategory[];
  isZeroTotal: boolean;
};

/**
 * [概要]
 * ユーザーの指定された年の累計獲得ポイントと内訳を表示する。
 */
export default function PaymentPointFilterSummary({
  total,
  categories,
  chartConfig,
  chartCategories,
  isZeroTotal,
}: Props) {
  return (
    <div className="flex flex-col">
      {/* カテゴリー別グラフ */}
      <ChartContainer
        config={chartConfig}
        className="m-auto h-[300px] w-[300px]"
      >
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={chartCategories}
              innerRadius="50%"
              startAngle={-270} // デフォルトの基準点が 90° なので -270° 回転させ 0° を基準にする
              endAngle={-630} // startAngle から -360° 回転させる
              dataKey="value"
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) - 2}
                          className="fill-foreground font-bold text-xl"
                        >
                          {total.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 16}
                          className="fill-muted-foreground text-sm"
                        >
                          pt
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
              {chartCategories.map((value) => (
                <Cell key={value.id} fill={value.color} />
              ))}
            </Pie>
            {!isZeroTotal ? (
              <ChartTooltip content={<ChartTooltipContent />} />
            ) : null}
          </PieChart>
        </ResponsiveContainer>
      </ChartContainer>

      {/* カテゴリー別リスト */}
      <div className="space-y-2 px-3">
        {categories.map((category, index) => (
          <div
            key={index}
            className="flex flex-col gap-2 rounded-lg border bg-white p-4"
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="h-4 w-4 rounded"
                  style={{ backgroundColor: category.color }}
                />
                <span className="font-semibold text-sm">{category.name}</span>
              </div>
              <span>
                <span className="font-semibold text-lg">
                  {category.total.toLocaleString()}
                </span>
                <span className="ml-1 text-xs">pt</span>
              </span>
            </div>

            <p className="text-muted-foreground text-xs">
              {category.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

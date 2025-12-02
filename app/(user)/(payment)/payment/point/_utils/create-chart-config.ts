import type { ChartConfig } from "@/core/components/ui/chart";
import { POINT_CHART_DISABLED_COLOR } from "../_constants";
import type { PaymentPointCategorySummaryType } from "../_service/get-payment-point-summary";

export type ChartCategory = {
  id: string;
  name?: string;
  color: string;
  value: number;
};

/**
 * [概要]
 * ポイントカテゴリーをもとに、チャートの設定を作成する。
 */
export function createChartOptionsByCategories(
  categories: PaymentPointCategorySummaryType[],
  options: { isZeroTotal?: boolean } = {},
) {
  const chartConfig: ChartConfig = {};
  const chartCategories: ChartCategory[] = [];

  for (let i = 0; i < categories.length; i++) {
    const category = categories[i];

    // チャートの設定を追加
    chartConfig[category.id] = {
      label: category.name,
      color: category.color,
    };

    // カテゴリーのデータを追加
    chartCategories.push({
      id: category.id,
      name: category.name,
      color: category.color,
      value: category.total,
    });
  }

  // ゼロ用のカテゴリーを追加
  chartCategories.push({
    id: "spacer",
    color: POINT_CHART_DISABLED_COLOR,
    value: options.isZeroTotal ? 1 : 0, // トータルがゼロの場合は 1 を表示する
  });

  return {
    config: chartConfig,
    categories: chartCategories,
  };
}

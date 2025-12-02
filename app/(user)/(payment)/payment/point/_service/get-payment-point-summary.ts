import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import {
  db,
  paymentTransactions,
  payments,
  pointCategories,
  pointEvents,
} from "@/db";
import { and, eq, gte, lte, sum } from "drizzle-orm";
import { keyBy } from "es-toolkit";
import { POINT_CHART_COLORS } from "../_constants";

export type PaymentPointCategorySummaryType = {
  id: string;
  name: string;
  description: string;
  color: string;
  total: number;
};

type PaymentPointSummaryType = {
  total: number;
  categories: PaymentPointCategorySummaryType[];
};

/**
 * [概要]
 * ユーザーの獲得ポイントサマリーを取得する
 */
export async function getPaymentPointSummary(props: { year?: number } = {}) {
  const user = await checkUserWithAccount();
  const year = props.year;

  // 基本となる条件を定義
  const baseConditions = and(
    eq(payments.status, "SUCCESS"),
    eq(payments.userAccountId, user.userAccount.id),
  );

  // 日付のフィルターを定義（year が指定されている場合のみ適用）
  const dateRangeConditions = year
    ? and(
        gte(
          payments.tranAt,
          DateTime.fromObject({ year, month: 1, day: 1 })
            .startOf("day")
            .toJSDate(),
        ),
        lte(
          payments.tranAt,
          DateTime.fromObject({ year, month: 12, day: 31 })
            .endOf("day")
            .toJSDate(),
        ),
      )
    : undefined;

  // Batch を用いてクエリを実行
  const [
    // カテゴリー一覧
    pointCategoryList,

    // 決済・クーポン
    [paymentPointTotal],

    // カテゴリーごとの集計
    categorizedPoints,
  ] = await db.batch([
    // カテゴリー一覧
    db
      .select({
        id: pointCategories.id,
        name: pointCategories.name,
        description: pointCategories.description,
      })
      .from(pointCategories)
      .orderBy(pointCategories.displayOrder),

    // 決済・クーポン ... 選択年の合計
    db
      .select({
        value: sum(paymentTransactions.pointIncentive).mapWith(
          (number) => Number(number) || 0,
        ),
      })
      .from(paymentTransactions)
      .innerJoin(payments, eq(payments.id, paymentTransactions.paymentId))
      .where(and(baseConditions, dateRangeConditions)),

    // カテゴリー別 ... 選択年の合計
    db
      .select({
        id: pointCategories.id,
        value: sum(paymentTransactions.pointCharged).mapWith(
          (number) => Number(number) || 0,
        ),
      })
      .from(pointCategories)
      .innerJoin(
        pointEvents,
        eq(pointEvents.pointCategoryId, pointCategories.id),
      )
      .innerJoin(payments, eq(payments.pointEventId, pointEvents.id))
      .innerJoin(
        paymentTransactions,
        eq(paymentTransactions.paymentId, payments.id),
      )
      .groupBy(pointCategories.id)
      .where(and(baseConditions, dateRangeConditions)),
  ]);

  // カテゴリー別で集計した値の id をキーとした map を作成する（あらかじめマッピングすることでループ数を削減する）
  const categorizedPointsMap = keyBy(categorizedPoints, (v) => v.id);

  // 決済カテゴリー
  const paymentCategoryName = siteConfig.provider.settings.fixedPointType.find(
    (v) => v.isPayment,
  )?.name;

  // 全ての合計値
  let allTotal = 0;

  // NOTE: 集計時、カテゴリー別でのポイントの合計値（value）が取得できないとカテゴリー自体のデータが取得されない。
  //       そのため、単純なカテゴリー一覧取得クエリをもとに、並び順が同じくなるようにカテゴリーを追加する。
  const categories: PaymentPointCategorySummaryType[] = [];
  for (let i = 0; i < pointCategoryList.length; i++) {
    const category = pointCategoryList[i];
    const color = POINT_CHART_COLORS[i % POINT_CHART_COLORS.length];

    // 決済カテゴリーの場合は、決済カテゴリーのポイントの合計値を追加する
    let total = categorizedPointsMap[category.id]?.value || 0;
    if (paymentCategoryName && paymentCategoryName === category.name) {
      total += paymentPointTotal.value;
    }

    allTotal += total; // 全ての合計値に加算
    categories.push({ ...category, total, color });
  }

  return {
    categories,
    total: allTotal,
  } satisfies PaymentPointSummaryType;
}

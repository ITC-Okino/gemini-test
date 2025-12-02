import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import { ValidationError } from "@/core/lib/exceptions";
import { logger } from "@/core/lib/logger";
import { db, merchantStores, paymentSettlements } from "@/db";
import {
  paymentDailyMerchantSettlements,
  paymentDailyMerchantStoreSettlements,
  paymentPeriodicMerchantSettlements,
  paymentPeriodicMerchantStoreSettlements,
} from "@/db/schema/payment-settlement";
import {
  PaymentSettlementStatusEnum,
  PaymentSettlementTypeEnum,
} from "@/db/schema/payment-settlement.enum";
import {
  type Column,
  type SQL,
  type Table,
  and,
  desc,
  eq,
  gte,
  lt,
  sql,
} from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { safeParse } from "valibot";
import {
  type CreatingPaymentSettlement,
  createIssueNumber,
  creatingPaymentSettlementSchema,
} from "./settlement";
import { updatePaymentSettlementStatuses } from "./update-payment-settlement-statuses";

/**
 * 加盟店の決済を集計する
 *
 * - 処理の流れ
 *   1. 加盟店と紐づく全ての店舗を取得
 *   2. 日別と締めの生成可能なデータをデフォルト値で全て生成
 *   3. 加盟店に紐づく決済精算データを全て取得
 *   4. 取得した決済精算データをループし日別と締め精算データの基本値を集計
 *   5. 基本データをもとに日別と締め精算データを生成
 *   6. 日別と締め精算データを一括保存（onConflictDoUpdateでデータが存在する場合は更新）
 */
export async function createPaymentSettlements(
  props: CreatingPaymentSettlement,
) {
  // MARK:
  //   パラメーターの検証を行う

  // パラメーターの検証
  const parsedPropsResult = safeParse(creatingPaymentSettlementSchema, props);
  if (!parsedPropsResult.success) {
    const issues = parsedPropsResult.issues;
    const msg = "パラメーターが不正だったため、精算データの作成を中止しました";
    const error = new ValidationError(issues.map((v) => v.message).join(", "));
    logger.error(msg, props, error);
    throw error;
  }

  // パラメーターを取得
  const safeProps = parsedPropsResult.output;
  try {
    logger.info("精算データの作成を開始します", safeProps);

    // MARK:
    //   精算に必要なデータを整理する

    // パラメーターを分解
    const { merchantId, periodicDate } = safeProps;

    // 日付をフォーマットに変換
    const periodFrom = DateTime.fromFormat(periodicDate.from, "yyyyMMdd");
    const periodTo = DateTime.fromFormat(periodicDate.to, "yyyyMMdd");

    // 日別精算対象日のリストを作成
    const dates = Array.from(
      { length: periodTo.diff(periodFrom, "days").days + 1 },
      (_, i) => periodFrom.plus({ days: i }).toFormat("yyyyMMdd"),
    );

    // 繰越基準額を取得
    const periodicCarryoverThreshold = Number(
      safeProps.periodicCarryoverThreshold ??
        siteConfig.provider.settlement.periodicPaymentCarryoverThreshold,
    );

    // 必要データを取得
    const [
      merchantStoreList,
      merchantPaymentSettlements,
      [prevPeriodicMerchantCarryover],
    ] = await db.batch([
      // 加盟店の店舗一覧を取得
      db
        .select({ id: merchantStores.id })
        .from(merchantStores)
        .where(eq(merchantStores.merchantId, merchantId)),

      // 加盟店の決済一覧を取得
      db
        .select()
        .from(paymentSettlements)
        .where(
          and(
            eq(paymentSettlements.merchantId, merchantId),
            gte(
              paymentSettlements.settlementAt,
              periodFrom.startOf("day").toJSDate(),
            ),
            lt(
              paymentSettlements.settlementAt,
              periodTo.plus({ day: 1 }).startOf("day").toJSDate(),
            ),
          ),
        ),

      // １つ前の加盟店精算データを取得（手動精算は除外）
      db
        .select({
          amount: paymentPeriodicMerchantSettlements.nextPeriodCarryoverAmount,
        })
        .from(paymentPeriodicMerchantSettlements)
        .where(
          and(
            eq(paymentPeriodicMerchantSettlements.merchantId, merchantId),
            eq(
              paymentPeriodicMerchantSettlements.status,
              PaymentSettlementStatusEnum.SUCCESS,
            ),
            lt(
              paymentPeriodicMerchantSettlements.settlementPeriodFrom,
              periodicDate.from,
            ),
            eq(paymentPeriodicMerchantSettlements.isManual, false),
          ),
        )
        .orderBy(desc(paymentPeriodicMerchantSettlements.settlementPeriodFrom))
        .limit(1),
    ]);

    // MARK:
    //   生成されるべき日別・締め精算データの初期値を生成する処理。

    /** 加盟店 - 締め精算データ */
    const merchantPeriodicSettlementAggregation =
      createDefaultPaymentSettlementAggregationValue();

    /** 加盟店 - 日別精算データ */
    const merchantDailySettlementAggregationMap = new Map(
      dates.map((date) => [
        date, // unique key を 精算対象日 とする
        createDefaultPaymentSettlementAggregationValue(),
      ]),
    );

    /** 店舗 - 締め精算データ */
    const merchantStorePeriodicSettlementAggregationMap = new Map(
      merchantStoreList.map((merchantStore) => [
        merchantStore.id, // unique key を 店舗ID とする
        createDefaultPaymentSettlementAggregationValue(),
      ]),
    );

    /** 店舗 - 日別精算データ */
    const merchantStoreDailySettlementAggregationMapStorage = new Map(
      merchantStoreList.map((merchantStore) => [
        merchantStore.id, // unique key を 店舗ID とする
        new Map(
          dates.map((date) => [
            date, // unique key を 精算対象日 とする
            createDefaultPaymentSettlementAggregationValue(),
          ]),
        ),
      ]),
    );

    // MARK:
    //   対象加盟店で発生した決済をループし、日別と締め精算データの基本値を更新する処理。

    for (const settlement of merchantPaymentSettlements) {
      const settlementDate = settlement.settlementAt
        ? DateTime.fromJSDate(settlement.settlementAt).toFormat("yyyyMMdd")
        : undefined;

      // 精算対象日が存在しない場合はスキップ
      if (!settlementDate) {
        continue;
      }

      // 加盟店締め精算データを更新
      updateSettlementAggregation({
        aggregation: merchantPeriodicSettlementAggregation,
        settlement,
      });

      // 加盟店日別精算データを取得
      const merchantDailyAggregation =
        merchantDailySettlementAggregationMap.get(settlementDate);
      if (merchantDailyAggregation) {
        // 日別の精算データの基本値を更新
        updateSettlementAggregation({
          aggregation: merchantDailyAggregation,
          settlement,
        });
      }

      // 決済が店舗に紐づいている場合は店舗の処理を行う
      const merchantStoreId = settlement.merchantStoreId;
      if (merchantStoreId) {
        // 店舗締め精算データを取得
        const merchantStorePeriodicAggregation =
          merchantStorePeriodicSettlementAggregationMap.get(merchantStoreId);
        if (merchantStorePeriodicAggregation) {
          // 締めの精算データの基本値を更新
          updateSettlementAggregation({
            aggregation: merchantStorePeriodicAggregation,
            settlement,
          });
        }

        // 店舗日別精算データを取得
        const merchantStoreDailyAggregationMap =
          merchantStoreDailySettlementAggregationMapStorage.get(
            merchantStoreId,
          );
        const merchantStoreDailyAggregation =
          merchantStoreDailyAggregationMap?.get(settlementDate);
        if (merchantStoreDailyAggregation) {
          // 日別の精算データの基本値を更新
          updateSettlementAggregation({
            aggregation: merchantStoreDailyAggregation,
            settlement,
          });
        }
      }
    }

    // 精算データを作成・更新するクエリ一覧
    const mutationSQLs: [BatchItem<"sqlite">, ...BatchItem<"sqlite">[]] = [
      // 加盟店締め精算データを保存
      db
        .insert(paymentPeriodicMerchantSettlements)
        .values({
          status: PaymentSettlementStatusEnum.SUCCESS,
          merchantId,
          issueNumber: createIssueNumber(),
          ...calculatePeriodicSettlementAggregation({
            aggregation: merchantPeriodicSettlementAggregation,
            prevPeriodCarryoverAmount: prevPeriodicMerchantCarryover?.amount,
            periodicCarryoverThreshold,
            periodicDate,
          }),
        })
        .onConflictDoUpdate({
          target: [
            paymentPeriodicMerchantSettlements.merchantId,
            paymentPeriodicMerchantSettlements.settlementPeriodFrom,
          ],
          set: createUpsertUpdateColumns({
            table: paymentPeriodicMerchantSettlements,
            excludes: ["id", "createdAt"],
          }),
        }),
    ];

    // 加盟店日別精算データを保存
    const merchantDailySettlementValues = Array.from(
      merchantDailySettlementAggregationMap.entries(),
    ).map(([settlementDate, aggregation]) => ({
      status: PaymentSettlementStatusEnum.SUCCESS,
      merchantId,
      settlementDate,
      ...aggregation,
    }));
    if (merchantDailySettlementValues.length > 0) {
      mutationSQLs.push(
        db
          .insert(paymentDailyMerchantSettlements)
          .values(merchantDailySettlementValues)
          .onConflictDoUpdate({
            target: [
              paymentDailyMerchantSettlements.merchantId,
              paymentDailyMerchantSettlements.settlementDate,
            ],
            set: createUpsertUpdateColumns({
              table: paymentDailyMerchantSettlements,
              excludes: ["id", "createdAt"],
            }),
          }),
      );
    }

    // 店舗締め精算データを保存
    const merchantStorePeriodicSettlementValues = Array.from(
      merchantStorePeriodicSettlementAggregationMap.entries(),
    ).flatMap(([merchantStoreId, aggregation]) => ({
      status: PaymentSettlementStatusEnum.SUCCESS,
      merchantId,
      merchantStoreId,
      ...calculatePeriodicSettlementAggregation({
        aggregation,
        periodicDate,
      }),
    }));
    if (merchantStorePeriodicSettlementValues.length > 0) {
      mutationSQLs.push(
        db
          .insert(paymentPeriodicMerchantStoreSettlements)
          .values(merchantStorePeriodicSettlementValues)
          .onConflictDoUpdate({
            target: [
              paymentPeriodicMerchantStoreSettlements.merchantId,
              paymentPeriodicMerchantStoreSettlements.merchantStoreId,
              paymentPeriodicMerchantStoreSettlements.settlementPeriodFrom,
            ],
            set: createUpsertUpdateColumns({
              table: paymentPeriodicMerchantStoreSettlements,
              excludes: ["id", "createdAt"],
            }),
          }),
      );
    }

    // 店舗日別精算データを保存
    const merchantStoreDailySettlementValues = Array.from(
      merchantStoreDailySettlementAggregationMapStorage.entries(),
    ).flatMap(([merchantStoreId, storeMap]) =>
      Array.from(storeMap.entries()).map(([settlementDate, aggregation]) => ({
        status: PaymentSettlementStatusEnum.SUCCESS,
        merchantId,
        merchantStoreId,
        settlementDate,
        ...aggregation,
      })),
    );
    if (merchantStoreDailySettlementValues.length > 0) {
      mutationSQLs.push(
        db
          .insert(paymentDailyMerchantStoreSettlements)
          .values(merchantStoreDailySettlementValues)
          .onConflictDoUpdate({
            target: [
              paymentDailyMerchantStoreSettlements.merchantId,
              paymentDailyMerchantStoreSettlements.merchantStoreId,
              paymentDailyMerchantStoreSettlements.settlementDate,
            ],
            set: createUpsertUpdateColumns({
              table: paymentDailyMerchantStoreSettlements,
              excludes: ["id", "createdAt"],
            }),
          }),
      );
    }

    // 日別精算データを保存
    await db.batch(mutationSQLs);

    // 精算データの作成に成功したことをログに出力
    logger.info("精算データの作成に成功しました", safeProps);

    // エラー時はログを出力してステータスを FAILED に更新
  } catch (error) {
    // エラーをログに出力
    logger.error("精算データの作成に失敗しました", safeProps, error as Error);

    // 精算データのステータスを FAILED に更新
    await updatePaymentSettlementStatuses({
      status: PaymentSettlementStatusEnum.FAILED,
      merchantIds: [safeProps.merchantId],
      periodicDateFrom: safeProps.periodicDate.from,
    }).catch(() => {
      logger.error(
        "精算データのステータスを FAILED に更新できませんでした",
        safeProps,
        error as Error,
      );
    });

    // エラーをスロー
    throw error;
  }
}

/**
 * 精算データの基本値の型
 */
export type PaymentSettlementAggregation = Pick<
  | typeof paymentDailyMerchantSettlements.$inferSelect
  | typeof paymentDailyMerchantStoreSettlements.$inferSelect
  | typeof paymentPeriodicMerchantSettlements.$inferSelect
  | typeof paymentPeriodicMerchantStoreSettlements.$inferSelect,
  | "chargeCount"
  | "chargeAmount"
  | "chargeFee"
  | "chargeFeeConsumptionTax"
  | "chargeCancelCount"
  | "chargeCancelAmount"
  | "chargeCancelFee"
  | "chargeCancelFeeConsumptionTax"
  | "paymentCount"
  | "paymentAmount"
  | "paymentFee"
  | "paymentFeeConsumptionTax"
  | "paymentCancelCount"
  | "paymentCancelAmount"
  | "paymentCancelFee"
  | "paymentCancelFeeConsumptionTax"
  | "pointPaymentCount"
  | "pointPaymentAmount"
  | "pointPaymentFee"
  | "pointPaymentCancelCount"
  | "pointPaymentCancelAmount"
  | "pointPaymentCancelFee"
  | "pointRewardIssueCount"
  | "pointRewardUsageCount"
  | "pointRewardUsageAmount"
  | "pointRewardUsageConsumptionTax"
>;

/**
 * 精算データの基本値を作成
 */
function createDefaultPaymentSettlementAggregationValue(): PaymentSettlementAggregation {
  return {
    chargeCount: 0,
    chargeAmount: 0,
    chargeFee: 0,
    chargeFeeConsumptionTax: 0,
    chargeCancelCount: 0,
    chargeCancelAmount: 0,
    chargeCancelFee: 0,
    chargeCancelFeeConsumptionTax: 0,
    paymentCount: 0,
    paymentAmount: 0,
    paymentFee: 0,
    paymentFeeConsumptionTax: 0,
    paymentCancelCount: 0,
    paymentCancelAmount: 0,
    paymentCancelFee: 0,
    paymentCancelFeeConsumptionTax: 0,
    pointPaymentCount: 0,
    pointPaymentAmount: 0,
    pointPaymentFee: 0,
    pointPaymentCancelCount: 0,
    pointPaymentCancelAmount: 0,
    pointPaymentCancelFee: 0,
    pointRewardIssueCount: 0,
    pointRewardUsageCount: 0,
    pointRewardUsageAmount: 0,
    pointRewardUsageConsumptionTax: 0,
  };
}

/**
 * 精算データの基本値を更新
 */
function updateSettlementAggregation(props: {
  aggregation: PaymentSettlementAggregation;
  settlement: typeof paymentSettlements.$inferSelect;
}) {
  const a = props.aggregation;
  const s = props.settlement;

  a.chargeCount += s.chargeAmount > 0 ? 1 : 0;
  a.chargeAmount += s.chargeAmount;
  a.chargeFee += s.chargeFee;
  a.chargeFeeConsumptionTax += s.chargeFeeConsumptionTax;
  a.chargeCancelCount += s.chargeCancelAmount > 0 ? 1 : 0;
  a.chargeCancelAmount += s.chargeCancelAmount;
  a.chargeCancelFee += s.chargeCancelFee;
  a.chargeCancelFeeConsumptionTax += s.chargeCancelFeeConsumptionTax;
  a.paymentCount += s.paymentAmount > 0 ? 1 : 0;
  a.paymentAmount += s.paymentAmount;
  a.paymentFee += s.paymentFee;
  a.paymentFeeConsumptionTax += s.paymentFeeConsumptionTax;
  a.paymentCancelCount += s.paymentCancelAmount > 0 ? 1 : 0;
  a.paymentCancelAmount += s.paymentCancelAmount;
  a.paymentCancelFee += s.paymentCancelFee;
  a.paymentCancelFeeConsumptionTax += s.paymentCancelFeeConsumptionTax;
  a.pointPaymentCount += s.pointPaymentAmount > 0 ? 1 : 0;
  a.pointPaymentAmount += s.pointPaymentAmount;
  a.pointPaymentFee += s.pointPaymentFee;
  a.pointPaymentCancelCount += s.pointPaymentCancelAmount > 0 ? 1 : 0;
  a.pointPaymentCancelAmount += s.pointPaymentCancelAmount;
  a.pointPaymentCancelFee += s.pointPaymentCancelFee;
  a.pointRewardIssueCount += s.pointRewardIssueCount;
  a.pointRewardUsageCount += s.pointRewardUsageAmount > 0 ? 1 : 0;
  a.pointRewardUsageAmount += s.pointRewardUsageAmount;
  a.pointRewardUsageConsumptionTax += s.pointRewardUsageConsumptionTax;
}

/**
 * 締め精算データを計算する
 *
 * @param props.aggregation                       基本的な精算値
 * @param props.periodicDate                      精算対象期間
 * @param props.prevPeriodCarryoverAmount         前期からの繰越金額
 * @param props.periodicPaymentCarryoverThreshold 繰越基準額
 */
function calculatePeriodicSettlementAggregation(props: {
  aggregation: PaymentSettlementAggregation;
  periodicDate: { from: string; to: string };
  prevPeriodCarryoverAmount?: number;
  periodicCarryoverThreshold?: number;
}) {
  const { aggregation, periodicDate } = props;
  const prevPeriodCarryoverAmount = props.prevPeriodCarryoverAmount || 0;
  const periodicCarryoverThreshold = props.periodicCarryoverThreshold || 0;

  /**
   * 支払金額の計算（加盟店に支払う金額）
   *   - チャージ手数料
   *   - チャージ手数料消費税
   *   - チャージ取消金額
   *   - 決済金額
   *   - 決済取消手数料
   *   - 決済取消手数料消費税
   *   - ポイント決済金額
   *   - ポイント決済取消手数料
   *   - ポイント交換商品利用金額（非課税）
   */
  const paymentAmount =
    aggregation.chargeFee +
    aggregation.chargeFeeConsumptionTax +
    aggregation.chargeCancelAmount +
    aggregation.paymentAmount +
    aggregation.paymentCancelFee +
    aggregation.paymentCancelFeeConsumptionTax +
    aggregation.pointPaymentAmount +
    aggregation.pointPaymentCancelFee +
    aggregation.pointRewardUsageAmount;

  /**
   * 2. 請求金額の計算（加盟店から請求する金額）
   *   - チャージ金額
   *   - チャージ取消手数料
   *   - チャージ取消手数料消費税
   *   - 決済手数料
   *   - 決済手数料消費税
   *   - 決済取消金額
   *   - ポイント決済手数料
   *   - ポイント決済取消金額
   */
  const billingAmount =
    aggregation.chargeAmount +
    aggregation.chargeCancelFee +
    aggregation.chargeCancelFeeConsumptionTax +
    aggregation.paymentFee +
    aggregation.paymentFeeConsumptionTax +
    aggregation.paymentCancelAmount +
    aggregation.pointPaymentFee +
    aggregation.pointPaymentCancelAmount;

  /**
   * 支払いと請求の差額（前期繰越を含む）
   *   - 正の値：支払いのほうが多い
   *   - 負の値：請求のほうが多い
   */
  const amountDiff = paymentAmount + prevPeriodCarryoverAmount - billingAmount;

  /**
   * 繰越が必要かどうかの判定
   *   - 支払い残高のほうが請求残高より多い
   *   - 支払い残高と請求残高の差が繰越基準額より小さい
   */
  const shouldCarryover =
    paymentAmount + prevPeriodCarryoverAmount > billingAmount &&
    amountDiff < periodicCarryoverThreshold;

  return {
    // 精算対象期間の設定
    settlementPeriodFrom: periodicDate.from,
    settlementPeriodTo: periodicDate.to,

    // 基本的な精算値をそのまま設定
    ...aggregation,

    /**
     * 精算種別の決定
     *   - 差額が0以上の場合：支払い（加盟店に支払う）
     *   - 差額が負の場合：請求（加盟店から請求する）
     */
    settlementType:
      amountDiff >= 0
        ? PaymentSettlementTypeEnum.PAYMENT
        : PaymentSettlementTypeEnum.BILLING,

    /**
     * 精算金額の設定
     *   - 繰越が必要な場合：0（次期に繰り越す）
     *   - それ以外の場合：差額の絶対値
     */
    settlementAmount: shouldCarryover ? 0 : Math.abs(amountDiff),

    // 支払い・請求金額の設定
    settlementPaymentAmount: paymentAmount,
    settlementBillingAmount: billingAmount,

    // 繰越金額の設定
    prevPeriodCarryoverAmount, // 前期からの繰越金額
    nextPeriodCarryoverAmount: shouldCarryover ? amountDiff : 0, // 次期への繰越金額
  };
}

/**
 * onConflictDoUpdate の設定を生成する関数。
 */
function createUpsertUpdateColumns<T extends Table>(props: {
  table: T;
  excludes?: (keyof T)[];
}) {
  const excludedColumnsMap =
    props.excludes?.reduce(
      (acc, column) => {
        acc[column] = true;
        return acc;
      },
      {} as Record<PropertyKey, boolean>,
    ) || {};

  const entries: [PropertyKey, SQL][] = [];
  for (const [key, column] of Object.entries(props.table)) {
    if (!excludedColumnsMap[key]) {
      const c: Column = column;
      entries.push([key, sql`excluded."${sql.raw(c.name)}"`]);
    }
  }

  return Object.fromEntries(entries);
}

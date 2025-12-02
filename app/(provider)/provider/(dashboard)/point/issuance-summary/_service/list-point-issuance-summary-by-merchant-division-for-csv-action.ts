"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, merchants, payments, pointEvents, providerDivisions } from "@/db";
import { PaymentTypeEnum, ProcessStatusEnum } from "@/db/enum";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import { and, desc, eq, isNotNull, isNull, or, sql } from "drizzle-orm";

const baseConditions = or(
  and(
    eq(pointEvents.applicationStatus, PointEventApplicationStatusEnum.APPROVED),
    isNotNull(pointEvents.merchantId),
  ),
  and(isNull(pointEvents.applicationStatus), isNull(pointEvents.merchantId)),
);

/**
 * CSV出力用に全加盟店・部門別ポイント発行集計データを取得する内部関数
 * フィルター条件なし、ページングなしで全データを返す
 * 承認済みまたは自治体作成のポイントイベントのみを対象とする
 */
async function listPointIssuanceSummaryByMerchantDivisionForCsv() {
  // 自治体作成のポイントイベント、または加盟店作成かつ承認済みのポイントイベントを集計対象とする

  // ポイント発行のみを集計するサブクエリ
  const issuanceCountSubquery = db
    .select({
      merchantId: pointEvents.merchantId,
      providerDivisionId: pointEvents.providerDivisionId,
      count: sql<number>`SUM(${payments.price})`.as("number"),
    })
    .from(payments)
    .innerJoin(pointEvents, eq(payments.pointEventId, pointEvents.id))
    .where(
      and(
        eq(payments.type, PaymentTypeEnum.POINT_EVENT),
        eq(payments.status, ProcessStatusEnum.SUCCESS),
        baseConditions,
      ),
    )
    .groupBy(pointEvents.merchantId, pointEvents.providerDivisionId)
    .as("issuanceCount");

  // 全データ取得
  const data = await db
    .select({
      merchantName: merchants.name,
      providerDivisionName: providerDivisions.name,
      issuanceCount: issuanceCountSubquery.count,
    })
    .from(issuanceCountSubquery)
    .leftJoin(merchants, eq(issuanceCountSubquery.merchantId, merchants.id))
    .leftJoin(
      providerDivisions,
      eq(issuanceCountSubquery.providerDivisionId, providerDivisions.id),
    )
    .orderBy(desc(issuanceCountSubquery.count));

  return data.map((summary) => ({
    ...summary,
    sponsor: summary.merchantName || summary.providerDivisionName || "不明",
    issuanceCount: summary.issuanceCount ?? 0,
  }));
}

/**
 * CSV出力用全加盟店・部門別ポイント発行集計取得の戻り値型
 */
export type ListPointIssuanceSummaryByMerchantDivisionForCsvType = Awaited<
  ReturnType<typeof listPointIssuanceSummaryByMerchantDivisionForCsv>
>;

const actionName = "listPointIssuanceSummaryByMerchantDivisionForCsvAction";

/**
 * CSV出力用に全加盟店・部門別ポイント発行集計データを取得するサーバーアクション
 * フィルター条件なし、ページングなしで全データを返す
 * 承認済みまたは自治体作成のポイントイベントのみを対象とする
 */
export async function listPointIssuanceSummaryByMerchantDivisionForCsvAction(): Promise<
  | { ok: true; data: ListPointIssuanceSummaryByMerchantDivisionForCsvType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ログインチェック
    const user = await checkCurrentUser();
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });

    logServerAction({
      actionName,
      params: {},
      user,
    });

    // データ取得
    const data = await listPointIssuanceSummaryByMerchantDivisionForCsv();

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: { count: data.length },
    });

    return { ok: true, data };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "加盟店・部門別ポイント発行集計データの取得に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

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
import { db, payments, pointEvents } from "@/db";
import { PaymentTypeEnum, ProcessStatusEnum } from "@/db/enum";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import { and, desc, eq, isNotNull, isNull, or, sql } from "drizzle-orm";

/**
 * 集計対象とするポイントイベントの基本条件を構築する
 */
const buildBaseConditions =
  // 自治体作成のポイントイベント、または加盟店作成かつ承認済みのポイントイベントを集計対象とする
  or(
    and(
      eq(
        pointEvents.applicationStatus,
        PointEventApplicationStatusEnum.APPROVED,
      ),
      isNotNull(pointEvents.merchantId),
    ),
    and(isNull(pointEvents.applicationStatus), isNull(pointEvents.merchantId)),
  );

/**
 * CSV出力用に全ポイント発行集計データを取得する内部関数
 * フィルター条件なし、ページングなしで全データを返す
 * 承認済みまたは自治体作成のポイントイベントのみを対象とする
 */
async function listPointIssuanceSummaryForCsv() {
  const baseConditions = buildBaseConditions;

  // ポイント発行のみを集計するサブクエリ
  const issuanceCountSubquery = db
    .select({
      pointEventId: payments.pointEventId,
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
    .groupBy(payments.pointEventId)
    .as("issuanceCount");

  // 全データ取得
  const data = await db
    .select({
      id: pointEvents.id,
      name: pointEvents.name,
      // 付与数
      issuanceCount: issuanceCountSubquery.count,
    })
    .from(pointEvents)
    .leftJoin(
      issuanceCountSubquery,
      eq(pointEvents.id, issuanceCountSubquery.pointEventId),
    )
    .where(baseConditions)
    .orderBy(desc(pointEvents.createdAt));

  return data.map((pointEvent) => ({
    ...pointEvent,
    issuanceCount: pointEvent.issuanceCount ?? 0,
  }));
}

export type ListPointIssuanceSummaryForCsvType = Awaited<
  ReturnType<typeof listPointIssuanceSummaryForCsv>
>;

const actionName = "listPointIssuanceSummaryForCsvAction";

/**
 * CSV出力用に全ポイント発行集計データを取得するサーバーアクション
 * フィルター条件なし、ページングなしで全データを返す
 * 承認済みまたは自治体作成のポイントイベントのみを対象とする
 */
export async function listPointIssuanceSummaryForCsvAction(): Promise<
  | { ok: true; data: ListPointIssuanceSummaryForCsvType }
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
    const data = await listPointIssuanceSummaryForCsv();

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
          title: "ポイント発行集計データの取得に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

"use server";

import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { createPaymentOrder } from "@/core/lib/coupon-system/payment/order";
import { chargeCard } from "@/core/lib/coupon-system/services/card/charge";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import { DateTime } from "@/core/lib/date";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
  logServerActionWarning,
} from "@/core/lib/logger/log-server-action";
import { isWithinRadius } from "@/core/lib/utils/geo";
import {
  db,
  payments,
  pointEventLocations,
  pointEvents,
  userAccountCards,
} from "@/db";
import { PaymentStatusEnum } from "@/db/enum";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import { and, eq, gte, isNotNull, isNull, lte, or, sql } from "drizzle-orm";
import { isNil } from "es-toolkit";
import { safeParse } from "valibot";
import { AcquirePointEventActionError } from "./acquire-point-event-error";
import {
  AcquirePointEventModel,
  type AcquirePointEventModelType,
} from "./model";

const actionName = "acquirePointEventAction";

/**
 * ポイントイベント取得のアクションの結果。
 */
export interface AcquirePointEventActionResult {
  isSuccess: boolean;
  hasTimeout: boolean;
  paymentOrderId: string;
}

/**
 * ポイントイベント取得のアクション。
 */
export async function acquirePointEventAction(props: {
  data: AcquirePointEventModelType;
}): Promise<
  | { ok: true; data: AcquirePointEventActionResult }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkUserWithAccount();

    // 実行をログに記録する
    logServerAction({
      user,
      actionName,
      params: props.data,
    });

    // 退会済みの場合はエラーを返す
    if (user.userAccount.cancelScheduledDate) {
      throw new AcquirePointEventActionError({
        description: "退会済みのため、ポイントの獲得が制限されています",
      });
    }

    // 入力値のバリデーション
    const safeInputResult = safeParse(AcquirePointEventModel, props.data);
    if (!safeInputResult.success) {
      throw new AcquirePointEventActionError({
        description: "データを正常に受け取れませんでした",
      });
    }

    // ポイントイベントの取得
    const input = safeInputResult.output;
    const [[pointEvent], [totalPointEventPrice], [card]] = await db.batch([
      // ポイントイベントの取得
      db
        .select({
          id: pointEvents.id,
          latitude: pointEvents.latitude, // 緯度
          longitude: pointEvents.longitude, // 経度
          limitPoint: pointEvents.limitPoint, // ポイントの上限
          rewardPoint: pointEvents.rewardPoint, // ポイントの獲得数
          pointCondition: pointEvents.pointCondition, // ポイント付与条件
          validTo: pointEvents.validTo, // 開始日
          validFrom: pointEvents.validFrom, // 終了日
          merchantId: pointEvents.merchantId, // 加盟店ID
        })
        .from(pointEvents)
        .where(
          and(
            eq(pointEvents.id, input.pointEventId),
            // 承認ステータスのチェック
            or(
              // 自治体作成のポイントイベント
              isNull(pointEvents.merchantId), // 自治体作成の場合は 承認ステータスチェック不要

              // 加盟店作成のポイントイベント
              and(
                eq(pointEvents.applicationStatus, "APPROVED"),
                isNotNull(pointEvents.merchantId),
              ),
            ),
          ),
        )
        .limit(1),

      // ポイントイベントが累計でいくつ獲得されたかを取得する
      db
        .select({
          price: sql<number>`sum(${payments.price})`.mapWith(
            (value) => Number(value) || 0,
          ),
        })
        .from(payments)
        .where(
          and(
            eq(payments.pointEventId, input.pointEventId),
            eq(payments.status, PaymentStatusEnum.SUCCESS),
          ),
        ),

      // カード情報の取得
      db
        .select({
          no: userAccountCards.cardNo,
          pinCode: userAccountCards.pinCode,
        })
        .from(userAccountCards)
        .where(eq(userAccountCards.userAccountId, user.userAccount.id))
        .limit(1),
    ]);

    // イベントが存在しない場合はエラーを吐く
    if (!pointEvent) {
      throw new AcquirePointEventActionError({
        description: "無効なイベント、または無効なURLです",
      });
    }

    // ポイント付与条件のチェック
    const alreadyAcquiredPointEvent = await db
      .select({ id: payments.id })
      .from(payments)
      .where(
        and(
          eq(payments.pointEventId, input.pointEventId),
          eq(payments.userAccountId, user.userAccount.id),
          eq(payments.status, PaymentStatusEnum.SUCCESS),
          pointEvent.pointCondition ===
            PointEventPointConditionEnum.ONCE_PER_DAY
            ? and(
                gte(
                  payments.createdAt,
                  DateTime.now().startOf("day").toJSDate(),
                ),
                lte(payments.createdAt, DateTime.now().endOf("day").toJSDate()),
              ) // 1日1回の場合
            : undefined, // 期間中1回の場合
        ),
      )
      .limit(1)
      .get();

    // 獲得数が上限に達している場合はエラーを吐く
    if (alreadyAcquiredPointEvent) {
      throw new AcquirePointEventActionError({
        description:
          pointEvent.pointCondition ===
          PointEventPointConditionEnum.ONCE_PER_DAY
            ? "ポイントの受け取りは1日1回までです"
            : "ポイントの受け取りは期間中1回までです",
      });
    }

    // イベントの合計獲得数が上限に達する可能性がある場合はエラーを吐く
    const nextTotalPointEventPrice =
      (totalPointEventPrice?.price || 0) + pointEvent.rewardPoint;
    if (nextTotalPointEventPrice > pointEvent.limitPoint) {
      throw new AcquirePointEventActionError({
        description:
          "当イベントで配布するポイントの上限に達したため、ポイントを獲得できませんでした",
      });
    }

    // 今日の日付
    const today = DateTime.now();

    // ポイントイベントの開始日がまだである場合はエラーを吐く
    if (today < DateTime.fromJSDate(pointEvent.validFrom)) {
      throw new AcquirePointEventActionError({
        description: "イベントが開始していません",
      });
    }

    // ポイントイベントの終了日が過ぎている場合はエラーを吐く
    if (today > DateTime.fromJSDate(pointEvent.validTo)) {
      throw new AcquirePointEventActionError({
        description: "イベントは終了しました",
      });
    }

    // ポイントイベントの位置情報が存在する場合は、ユーザーの位置情報との距離をチェックする
    if (!isNil(pointEvent.latitude) && !isNil(pointEvent.longitude)) {
      // 環境変数から半径を取得（デフォルト: 0.5km）
      const locationRadiusKm =
        Number(process.env.POINT_EVENT_LOCATION_RADIUS_KM) || 0.5;

      // ポイントの位置情報が半径 1km より外にある場合はエラーを吐く
      if (
        isNil(input.latitude) ||
        isNil(input.longitude) ||
        !isWithinRadius(
          { latitude: input.latitude, longitude: input.longitude },
          { latitude: pointEvent.latitude, longitude: pointEvent.longitude },
          { radius: locationRadiusKm },
        )
      ) {
        throw new AcquirePointEventActionError({
          description: "位置情報が確認できませんでした",
        });
      }
    }

    // カード情報がない場合はエラーを吐く
    if (!card) {
      throw new AcquirePointEventActionError({
        description: "カード情報が取得できませんでした",
      });
    }

    // 決済番号の作成
    const paymentOrder = await createPaymentOrder({
      userAccountId: user.userAccount.id,
    });

    // ポイントイベントに位置情報が存在する場合、位置情報データを記録
    const pointEventLocation =
      !isNil(pointEvent.latitude) && !isNil(pointEvent.longitude)
        ? await db
            .insert(pointEventLocations)
            .values({
              pointEventId: pointEvent.id,
              latitude: input.latitude,
              longitude: input.longitude,
            })
            .returning({ id: pointEventLocations.id })
            .get()
        : null;

    // 決済を実行する
    const paymentResult = await chargeCard({
      type: "valuecard",
      methodType: null,
      isPointEvent: true,
      point: pointEvent.rewardPoint,
      cardNo: card.no,
      pinCode: card.pinCode,
      userAccountId: user.userAccount.id,
      paymentOrderId: paymentOrder.id,
      pointEventId: pointEvent.id,
      providerTerminalId: paymentConnection.providerTerminalId,
      pointEventLocationId: pointEventLocation?.id,
      merchantId: pointEvent.merchantId || undefined,
    });

    // レスポンスを作成する
    const data: AcquirePointEventActionResult = {
      isSuccess: paymentResult.isSuccess,
      hasTimeout: paymentResult.hasTimeout,
      paymentOrderId: paymentOrder.id,
    };

    // NOTE: 決済精算データ作成は発生しない
    // ポイントイベントは自治体の作成するイベントのため、加盟店への精算対象外

    // 成功をログに記録する
    logServerActionSuccess({
      user,
      actionName,
      data: { data },
    });

    return { ok: true, data };
  } catch (error) {
    if (error instanceof AcquirePointEventActionError) {
      // エラーをログに記録する
      logServerActionWarning({
        actionName,
        message: `${error.title} / ${error.description}`,
      });

      return {
        ok: false,
        cause: {
          title: error.title,
          description: error.description,
        },
      };
    }

    if (error instanceof Error) {
      // エラーをログに記録する
      logServerActionError({
        actionName,
        error,
      });

      return {
        ok: false,
        cause: {
          title: error.message || errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    throw error;
  }
}

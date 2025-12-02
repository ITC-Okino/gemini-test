"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { createPaymentOrder } from "@/core/lib/coupon-system/payment/order";
import { chargeCard } from "@/core/lib/coupon-system/services/card/charge";
import { paymentConnection } from "@/core/lib/coupon-system/services/utils/connection";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, pointEvents, userAccountCards } from "@/db";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import {
  type GrantManualPointInput,
  grantManualPointInputSchema,
} from "./model";

const actionName = "grantManualPointAction";

/**
 * 手動ポイント付与を実行するアクション
 */
export async function grantManualPointAction(
  props: GrantManualPointInput,
): Promise<
  | { ok: true; data: { isSuccess: boolean } }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体管理者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // propsのバリデーション
    const { pointEventId, userAccountId } = parse(
      grantManualPointInputSchema,
      props,
    );

    // 必要な情報の取得
    const [[pointEvent], [userCard]] = await db.batch([
      // ポイントイベントの取得
      db
        .select({
          id: pointEvents.id,
          rewardPoint: pointEvents.rewardPoint,
        })
        .from(pointEvents)
        .where(eq(pointEvents.id, pointEventId))
        .limit(1),

      // カード情報の取得
      db
        .select({
          no: userAccountCards.cardNo,
          pinCode: userAccountCards.pinCode,
        })
        .from(userAccountCards)
        .where(eq(userAccountCards.userAccountId, userAccountId))
        .limit(1),
    ]);

    if (!pointEvent) {
      throw new Error("ポイントイベントが取得できませんでした");
    }

    if (!userCard) {
      throw new Error("カード情報が取得できませんでした");
    }

    // 決済番号の作成
    const paymentOrder = await createPaymentOrder({ userAccountId });

    // 決済を実行する
    const paymentResult = await chargeCard({
      type: "valuecard",
      methodType: "MANUAL",
      isPointEvent: true,
      cardNo: userCard.no,
      pinCode: userCard.pinCode,
      point: pointEvent.rewardPoint,
      pointEventId: pointEvent.id,
      paymentOrderId: paymentOrder.id,
      userAccountId: userAccountId,
      providerMemberId: user.providerMember?.id,
      providerTerminalId: paymentConnection.providerTerminalId,
    });

    const response = {
      isSuccess: paymentResult.isSuccess,
    };

    // 正常終了
    logServerActionSuccess({
      actionName,
      data: { response },
    });

    return {
      ok: true,
      data: response,
    };
  } catch (e) {
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: errorMessages.UnexpectedError,
          description: e.message || errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    throw e;
  }
}

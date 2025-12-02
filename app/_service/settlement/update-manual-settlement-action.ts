"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db } from "@/db";
import { paymentPeriodicMerchantSettlements } from "@/db/schema/payment-settlement";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import { UpdateManualSettlementModel } from "./update-manual-settlement-models";

const actionName = "updateManualSettlementAction";

/**
 * 手動精算フラグを更新する
 */
export async function updateManualSettlementAction(props: {
  id: string;
  isManual: boolean;
}) {
  try {
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体管理者のみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    logServerAction({
      actionName,
      user,
      params: props,
    });

    const parsed = parse(UpdateManualSettlementModel, props);

    // 手動精算フラグを更新
    await db
      .update(paymentPeriodicMerchantSettlements)
      .set({
        isManual: parsed.isManual,
      })
      .where(eq(paymentPeriodicMerchantSettlements.id, parsed.id));

    logServerActionSuccess({
      actionName,
      user,
    });

    return {
      success: true,
      message: "手動精算フラグを更新しました",
    };

    // ↓ エラー時の修正
  } catch (error) {
    logServerActionError({
      actionName,
      error: error as Error,
    });

    return {
      success: false,
      message: "手動精算フラグの更新に失敗しました",
    };
  }
}

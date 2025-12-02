"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { bankAccounts, db, merchants } from "@/db";
import { eq } from "drizzle-orm";
import { parse } from "valibot";
import { checkMerchantMutationAccess } from "./get-merchant-access";
import type { UpdateMerchantModelType } from "./models";
import { UpdateMerchantModel } from "./models";

const actionName = "updateMerchantAction";

// 戻り値の型
type UpdateMerchantReturnDataType = {
  id: string;
};

/**
 * [概要]
 * 既存の加盟店を更新する
 */
export async function updateMerchantAction(props: {
  data: UpdateMerchantModelType;
}): Promise<
  | { ok: true; data?: UpdateMerchantReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    const merchantId = props.data.id || "";

    const user = await checkCurrentUser();

    // 加盟店管理者以上または、加盟店のステータスがACTIVEの場合は更新可能
    checkMerchantMutationAccess({
      user,
      merchantId,
      type: "edit",
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = parse(UpdateMerchantModel, props.data);
    const parsedAddress = parsed.address || ({} as Record<string, undefined>);
    const parsedBank = parsed.bankAccount;

    // 加盟店の更新
    const result = await db.transaction(async (tx) => {
      let result: { id: string } | undefined;

      if (
        parsed.name ||
        parsed.representative ||
        parsed.representativeKana ||
        parsed.tel ||
        parsedAddress.zip ||
        parsedAddress.prefecture ||
        parsedAddress.city ||
        parsedAddress.address1 ||
        parsed.terminalIds !== undefined // 値が存在するまたはnull（未入力）の場合は更新
      ) {
        [result] = await tx
          .update(merchants)
          .set({
            name: parsed.name,
            representative: parsed.representative,
            representativeKana: parsed.representativeKana,
            tel: parsed.tel,
            zip: parsedAddress.zip,
            prefecture: parsedAddress.prefecture,
            city: parsedAddress.city,
            address1: parsedAddress.address1,
            terminalIds: parsed.terminalIds,
          })
          .where(eq(merchants.id, parsed.id))
          .returning({ id: merchants.id });
      }

      if (parsedBank) {
        const merchant = await tx
          .select({
            id: merchants.id,
            bankAccountId: merchants.bankAccountId,
          })
          .from(merchants)
          .where(eq(merchants.id, parsed.id))
          .limit(1)
          .get();

        if (merchant) {
          await tx
            .update(bankAccounts)
            .set({
              bankCode: parsedBank.bankCode,
              branchCode: parsedBank.branchCode,
              accountType: parsedBank.accountType,
              accountNumber: parsedBank.accountNumber,
              accountName: parsedBank.accountName,
            })
            .where(eq(bankAccounts.id, merchant.bankAccountId))
            .returning({ id: bankAccounts.id });
          result = { id: merchant.id };
        }
      }

      if (!result) {
        throw new Error("更新対象のデータが見つかりません");
      }

      return result;
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: result,
    });

    return { ok: true, data: result };

    // ↓ 想定外のエラーが発生したときの処理
  } catch (e) {
    if (e instanceof ForbiddenError) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: e.message,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      return {
        ok: false,
        cause: {
          title: "加盟店の更新に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    throw e;
  }
}

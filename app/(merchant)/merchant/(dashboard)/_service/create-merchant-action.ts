"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { bankAccounts, db, merchants } from "@/db";
import { parseAsync } from "valibot";
import type { CreateMerchantModelType } from "./models";
import { CreateMerchantModel } from "./models";

const actionName = "createMerchantAction";

// 戻り値の型
type CreateMerchantReturnDataType = {
  id: string;
};

/**
 * [概要]
 * 新しい加盟店を作成する
 */
export async function createMerchantAction(props: {
  data: CreateMerchantModelType;
}): Promise<
  | { ok: true; data: CreateMerchantReturnDataType }
  | { ok: false; cause: ErrorResponseBody }
> {
  try {
    // ユーザーの認証チェック
    const user = await checkCurrentUser();

    // ユーザーの権限チェック（自治体担当者、または、その上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });

    logServerAction({
      actionName,
      params: props,
      user,
    });

    // modelのバリデーション
    const parsed = await parseAsync(CreateMerchantModel, props.data);
    const parsedAddress = parsed.address;
    const parsedBank = parsed.bankAccount;

    // 新規加盟店作成
    const result = await db.transaction(async (tx) => {
      // 銀行口座を先に作成
      const [bankAccount] = await tx
        .insert(bankAccounts)
        .values({
          bankCode: parsedBank.bankCode,
          branchCode: parsedBank.branchCode,
          accountType: parsedBank.accountType,
          accountNumber: parsedBank.accountNumber,
          accountName: parsedBank.accountName,
        })
        .returning({ id: bankAccounts.id });
      // 加盟店を作成し、銀行口座IDを関連付け
      const [merchant] = await tx
        .insert(merchants)
        .values({
          customId: parsed.customId,
          name: parsed.name,
          representative: parsed.representative,
          representativeKana: parsed.representativeKana,
          tel: parsed.tel,
          zip: parsedAddress.zip,
          prefecture: parsedAddress.prefecture,
          city: parsedAddress.city,
          address1: parsedAddress.address1,
          status: "ACTIVE",
          terminalIds: parsed.terminalIds,
          bankAccountId: bankAccount.id,
        })
        .returning({ id: merchants.id });
      return merchant;
    });

    return {
      ok: true,
      data: {
        id: result.id,
      },
    };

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
          title: "加盟店の作成に失敗しました",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }

    // その他のエラー
    throw e;
  }
}

"use server";

import { convertCsvErrorMessage } from "@/core/components/csv/convert-validation-error";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ValidationError } from "@/core/lib/exceptions";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { bankAccounts, db, merchants } from "@/db";
import { eq } from "drizzle-orm";
import { safeParse } from "valibot";
import {
  CsvUploadMerchantCreateModel,
  CsvUploadMerchantUpdateModel,
} from "../models";

const actionName = "merchantListCsvUploadAction";

/**
 * [概要]
 * 加盟店リストをCSVアップロードする。
 */
export async function merchantListCsvUploadAction(props: {
  data: Record<string, unknown>[];
}): Promise<
  | { ok: true; data?: unknown }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  try {
    const user = await checkCurrentUser();
    logServerAction({
      actionName,
      params: props,
      user,
    });
    const { data } = props;
    // アクセス権限をチェック
    // ユーザーの権限チェック（自治体管理者またはその上位権限を持つユーザーのみ）
    checkUserAccess("provider", {
      role: "ADMIN",
      user,
    });

    // CSVアップロード処理
    // 最大件数チェック
    if (data.length > 999) {
      return {
        ok: false,
        cause: {
          title: "データの保存に失敗しました。",
          description:
            "一括登録できる件数は999件までです。CSVファイルを分割してください。",
        },
      };
    }

    // トランザクション処理

    const result = await db.transaction(async (tx) => {
      const promises = data.map(async (each, index) => {
        // 更新
        if ("id" in each) {
          const parseResult = safeParse(CsvUploadMerchantUpdateModel, each);
          if (parseResult.success) {
            // 更新対象が存在しない場合はエラー
            const merchant = await tx
              .select()
              .from(merchants)
              .where(eq(merchants.id, each.id as string))
              .limit(1);

            if (merchant.length === 0) {
              throw new ValidationError("CSV Upload error.", {
                cause: {
                  title: "CSVアップロードに失敗しました。",
                  description: `更新対象が存在しません。${each.id}:${each.name}`,
                  index: Number(index),
                },
              });
            }
            // 更新
            const updated = await tx
              .update(merchants)
              .set({
                name: parseResult.output.name,
                representative: parseResult.output.representative,
                representativeKana: parseResult.output.representativeKana,
                zip: parseResult.output.address?.zip,
                prefecture: parseResult.output.address?.prefecture,
                city: parseResult.output.address?.city,
                address1: parseResult.output.address?.address1,
                tel: parseResult.output.tel,
                terminalIds: parseResult.output.terminalIds,
                status: parseResult.output.status,
              })
              .where(eq(merchants.id, each.id as string))
              .returning();

            // 銀行口座の更新
            if (parseResult.output.bankAccount) {
              await tx
                .update(bankAccounts)
                .set({
                  bankCode: parseResult.output.bankAccount.bankCode,
                  branchCode: parseResult.output.bankAccount.branchCode,
                  accountType: parseResult.output.bankAccount.accountType,
                  accountNumber: parseResult.output.bankAccount.accountNumber,
                  accountName: parseResult.output.bankAccount.accountName,
                })
                .where(eq(bankAccounts.id, merchant[0].bankAccountId));
            }

            return updated;
          }
          // エラーメッセージの変換
          const messages = convertCsvErrorMessage(parseResult);
          throw new ValidationError("CSV Upload error.", {
            cause: {
              title: "CSVアップロードに失敗しました。",
              description: messages?.join("\n"),
              index: Number(index),
            },
          });
        }
        // 新規
        const parseResult = safeParse(CsvUploadMerchantCreateModel, each);
        if (parseResult.success) {
          const createdBankAccount = await tx
            .insert(bankAccounts)
            .values({
              bankCode: parseResult.output.bankAccount.bankCode,
              branchCode: parseResult.output.bankAccount.branchCode,
              accountType: parseResult.output.bankAccount.accountType,
              accountNumber: parseResult.output.bankAccount.accountNumber,
              accountName: parseResult.output.bankAccount.accountName,
            })
            .returning();

          // 追加
          const created = await tx
            .insert(merchants)
            .values({
              customId: parseResult.output.customId,
              name: parseResult.output.name,
              representative: parseResult.output.representative,
              representativeKana: parseResult.output.representativeKana,
              zip: parseResult.output.address?.zip,
              prefecture: parseResult.output.address?.prefecture,
              city: parseResult.output.address?.city,
              address1: parseResult.output.address?.address1,
              tel: parseResult.output.tel,
              bankAccountId: createdBankAccount[0].id,
              terminalIds: parseResult.output.terminalIds,
              status: parseResult.output.status,
            })
            .returning();
          return created;
        }
        // エラーメッセージの変換
        const messages = convertCsvErrorMessage(parseResult);

        throw new ValidationError("Can not change Job Assignee", {
          cause: {
            title: "CSVアップロードに失敗しました。",
            description: messages?.join("\n"),
            index: Number(index),
          },
        });
      });
      await Promise.all(promises);

      return true;
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: { result },
    });
    return { ok: true, data: result };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });

      // Validationエラーの場合は原因を返す
      if (e.name === "ValidationError" && e.cause) {
        return {
          ok: false,
          cause: e.cause as ErrorResponseBody,
        };
      }

      return {
        ok: false,
        cause: {
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

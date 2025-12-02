"use server";

import { checkCurrentUser } from "@/core/lib/auth/user/current";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { logger } from "@/core/lib/logger";
import {
  logServerAction,
  logServerActionError,
  logServerActionSuccess,
} from "@/core/lib/logger/log-server-action";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import {
  db,
  pointRewardOPGiftCardStockUploads,
  pointRewardOPGiftCardStocks,
} from "@/db";
import { ProcessStatusEnum } from "@/db/schema/common.enum";
import {
  type OPGiftCardStockUploadOperation,
  OPGiftCardStockUploadOperationEnum,
} from "@/db/schema/point.enum";
import { and, eq, inArray } from "drizzle-orm";
import type { OPGiftCardBulkUploadModelType } from "./models";

const actionName = "bulkUploadOPGiftCardStockAction";

/**
 * [概要]
 * OPギフトコードを一括でアップロードする
 *
 * [詳細]
 * - 一括アップロードまたは一括削除
 */
export async function bulkUploadOPGiftCardStockAction(props: {
  operationId: string; // 処理単位で発行されるID
  pointRewardId: string; // ポイント交換商品ID
  data: OPGiftCardBulkUploadModelType;
  operation: OPGiftCardStockUploadOperation;
}): Promise<
  | {
      ok: true;
      data: {
        processed: number;
      };
    }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
  const { data, operation } = props;
  try {
    const user = await checkCurrentUser();
    // アクセス権限をチェック
    await checkUserAccess("provider", {
      user,
      role: "ADMIN",
    });

    logServerAction({
      actionName,
      params: {
        operation,
        count: data.length,
      },
      user,
    });

    // トランザクションを使用して処理を実行
    const result = await db.transaction(async (tx) => {
      // 現在のレコードを取得
      const [record] = await tx
        .select()
        .from(pointRewardOPGiftCardStockUploads)
        .where(
          and(
            eq(
              pointRewardOPGiftCardStockUploads.operationId,
              props.operationId,
            ),
            eq(pointRewardOPGiftCardStockUploads.startCardNo, data[0].giftCode),
          ),
        );

      if (!record) {
        throw new Error("Record not found");
      }

      // すでに完了している場合は正常終了
      if (record.status === ProcessStatusEnum.SUCCESS) {
        return 0;
      }

      // ステータスを処理中に更新
      await tx
        .update(pointRewardOPGiftCardStockUploads)
        .set({
          status: ProcessStatusEnum.PROCESSING,
        })
        .where(
          and(
            eq(
              pointRewardOPGiftCardStockUploads.operationId,
              props.operationId,
            ),
            eq(pointRewardOPGiftCardStockUploads.startCardNo, data[0].giftCode),
          ),
        );

      let processed = 0;
      // 処理中に更新
      if (operation === OPGiftCardStockUploadOperationEnum.ADD) {
        // bulk insert
        const result = await tx.insert(pointRewardOPGiftCardStocks).values(
          data.map((card) => ({
            giftCode: card.giftCode,
            pointRewardId: props.pointRewardId,
            activated: false,
            deleted: false,
          })),
        );
        processed = result.rowsAffected ?? 0;
      } else {
        // bulk delete
        const result = await tx.delete(pointRewardOPGiftCardStocks).where(
          and(
            eq(pointRewardOPGiftCardStocks.activated, false),
            eq(pointRewardOPGiftCardStocks.deleted, false),
            eq(pointRewardOPGiftCardStocks.pointRewardId, props.pointRewardId),
            inArray(
              pointRewardOPGiftCardStocks.giftCode,
              data.map((card) => card.giftCode),
            ),
          ),
        );
        processed = result.rowsAffected ?? 0;
      }

      // ステータスを完了に更新
      await tx
        .update(pointRewardOPGiftCardStockUploads)
        .set({
          status: ProcessStatusEnum.SUCCESS,
          uploadedAt: new Date(),
          // 実際に追加、更新されたレコード数で更新
          processed,
        })
        .where(
          and(
            eq(
              pointRewardOPGiftCardStockUploads.operationId,
              props.operationId,
            ),
            eq(pointRewardOPGiftCardStockUploads.startCardNo, data[0].giftCode),
          ),
        );

      return processed;
    });

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: {
        operation,
        count: data.length,
        startCardNo: data[0].giftCode,
        endCardNo: data[data.length - 1].giftCode,
      },
    });
    return {
      ok: true,
      data: {
        processed: result,
      },
    };
  } catch (e) {
    // 想定外のエラーが発生したとき
    if (e instanceof Error) {
      logServerActionError({
        actionName,
        error: e,
      });
      // ステータスを完了に更新
      await db
        .update(pointRewardOPGiftCardStockUploads)
        .set({
          status: ProcessStatusEnum.FAILED,
        })
        .where(
          and(
            eq(
              pointRewardOPGiftCardStockUploads.operationId,
              props.operationId,
            ),
            eq(
              pointRewardOPGiftCardStockUploads.startCardNo,
              data[0]?.giftCode,
            ),
          ),
        )
        .catch(() => {
          if (e instanceof Error) {
            logger.error("Failed to update status to FAILED", {
              name: e.name,
              message: e.message,
              stack: e.stack,
              cause: e.cause,
            });
          }
        });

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

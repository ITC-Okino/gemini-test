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
import { getId } from "@/core/lib/utils/id";
import { db, providerCardStockUploads } from "@/db";
import { ProcessStatusEnum } from "@/db/schema/common.enum";
import type { CardStockUploadOperation } from "@/db/schema/provider.enum";

const actionName = "startBulkUploadAction";
export type ChunkProcessStatus = {
  index: number;
  startCardNo: string;
  endCardNo: string;
  recordCount: number;
  processed: number;
  status: "pending" | "processing" | "success" | "error";
}[];

/**
 * [概要]
 * バルクアップロードをトリガーする。
 *
 * [詳細]
 * - 処理ステータスのレコードを作成
 * - operationIdを採番して返す
 *
 * [補足]
 * -
 */
export async function startBulkUploadAction(props: {
  operation: CardStockUploadOperation;
  chunkInfo: ChunkProcessStatus;
}): Promise<
  | {
      ok: true;
      data: {
        operationId: string;
      };
    }
  | {
      ok: false;
      cause: ErrorResponseBody;
    }
> {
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
        operation: props.operation,
      },
      user,
    });
    const operationId = getId();

    await db.insert(providerCardStockUploads).values(
      props.chunkInfo.map((chunk) => ({
        startCardNo: chunk.startCardNo,
        endCardNo: chunk.endCardNo,
        operation: props.operation,
        operationId,
        status: ProcessStatusEnum.PENDING,
        uploadedById: user.id,
        recordCount: chunk.recordCount,
      })),
    );

    // 正常終了
    logServerActionSuccess({
      actionName,
      user,
      data: {},
    });
    return {
      ok: true,
      data: {
        operationId,
      },
    };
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
          title: errorMessages.UnexpectedError,
          description: errorMessages.SERVER_RESPONSE_ERROR,
        },
      };
    }
    throw e;
  }
}

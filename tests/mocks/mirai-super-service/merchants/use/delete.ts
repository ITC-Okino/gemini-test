import { deleteUseSchema } from "@/core/lib/coupon-system/model/merchants";
import type {
  TransactionErrorResponse,
  TransactionSuccessResponse,
} from "@/core/lib/coupon-system/model/response";
import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import { isTest } from "@/core/lib/utils/process";
import { db } from "@/db";
import { parse } from "valibot";
import {
  addItemCardStorageInMemory,
  cardStorageInMemory,
} from "../../_core/in-memory";

export type DeleteUseResponse =
  | TransactionSuccessResponse
  | TransactionErrorResponse;

export async function deleteUseHandler(request: Request): Promise<Response> {
  const currentDate = DateTime.now().toFormat("yyyyMMdd");
  const body = parse(deleteUseSchema, await request.json());

  const operationType = "USE_CANCEL";

  const volume = body.volumeCancel || 0;
  const volumeType = body.volumeTypeCancel || "VALUE";

  // ヘッダからトークンを取得
  let cardToken: string | null = request.headers.get("x-vgw-card-token");
  if (!cardToken) {
    // NOTE: 本来ならモックサーバーなのでアプリ側のDBを参照することはない。
    //       ただし、基本的にアプリ側・サービス側で同じ内容を保存しているため、特例でトークンを取得する
    const paymentTransaction = await db.query.paymentTransactions.findFirst({
      where: (db, { eq }) => eq(db.id, body.referenceTransactionId),
    });

    cardToken = paymentTransaction?.cardToken || null;
  }

  if (!cardToken) {
    throw new Error("トークンが見つかりません");
  }

  const cardNo = cardToken.slice(0, 16);
  let card = cardStorageInMemory.get(cardNo);
  if (!card) {
    if (isTest) {
      return new Response(
        JSON.stringify({
          result: {
            id: getId(),
            type: operationType,
            status: "FAILED",
            providerId: "1234567890",
            transactionId: body.transactionId,
            orderNo: "1234567890",
            reqNo: `${body.termId}-${currentDate}-123456`,
            cardNo: null,
            cardToken,

            // チャージ量
            volume,
            volumeType,

            // 総量
            valueUsed: 0,
            valueCharged: 0,
            valueBalance: 0,
            valueIncentive: 0,
            pointUsed: 0,
            pointCharged: 0,
            pointBalance: 0,
            pointIncentive: 0,

            // トランザクション結果
            tranNo: `${body.termId}-${currentDate}-123456`,
            tranNo2: "",
            originalErrorCode: "501",
            originalErrorMessage: "存在しないカード番号または PIN が不正です。",
            timeoutAt: null,

            // 日時
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        } satisfies TransactionErrorResponse),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    card = addItemCardStorageInMemory(cardNo);
  }

  // 使用量を集計（キャンセルなのでマイナスを掛ける）
  const valueUsed = volumeType === "POINT" ? 0 : volume * -1;
  const pointUsed = volumeType === "POINT" ? volume * -1 : 0;

  // インメモリから使用分を減算（キャンセルなので加算になる）
  card.basic -= valueUsed;
  // card.bonus += ...;
  // card.coupon += ...;
  card.point -= pointUsed;

  return new Response(
    JSON.stringify({
      result: {
        id: getId(),
        type: operationType,
        status: "SUCCESS",
        providerId: "1234567890",
        transactionId: body.transactionId,
        orderNo: "1234567890",
        reqNo: `${body.termId}-${currentDate}-123456`,
        cardNo: null,
        cardToken,

        // チャージ量
        volume,
        volumeType,

        // 総量
        valueUsed,
        valueCharged: 0,
        valueBalance: card.basic + card.bonus + card.coupon,
        valueIncentive: 0,
        pointUsed,
        pointCharged: 0,
        pointBalance: card.point,
        pointIncentive: 0,

        // トランザクション結果
        tranNo: `${body.termId}-${currentDate}-123456`,
        tranNo2: "",
        originalErrorCode: null,
        originalErrorMessage: null,
        timeoutAt: null,

        // 日時
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    } satisfies TransactionSuccessResponse),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

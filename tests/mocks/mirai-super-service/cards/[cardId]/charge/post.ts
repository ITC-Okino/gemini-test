import {
  cardsPathParamSchema,
  postChargeSchema,
} from "@/core/lib/coupon-system/model/cards";
import type {
  TransactionErrorResponse,
  TransactionSuccessResponse,
} from "@/core/lib/coupon-system/model/response";
import { getId } from "@/core/lib/utils/id";
import { isTest } from "@/core/lib/utils/process";
import { parse } from "valibot";
import {
  addItemCardStorageInMemory,
  cardStorageInMemory,
} from "../../../_core/in-memory";

export type PostChargeResponse =
  | TransactionSuccessResponse
  | TransactionErrorResponse;

export async function postChargeHandler(request: Request): Promise<Response> {
  // URLからcardNoを取得
  const url = new URL(request.url);
  // パスパラメータを制御
  const segments = url.pathname.split("/");
  const cardsIndex = segments.indexOf("cards");
  const cardNo = segments[cardsIndex + 1];

  const path = parse(cardsPathParamSchema, { cardNo });
  const body = parse(postChargeSchema, await request.json());

  const volume = body.volume || 0;
  const volumeType = body.chargeType || "VALUE";

  let card = cardStorageInMemory.get(path.cardNo);

  if (!card) {
    if (isTest) {
      return new Response(
        JSON.stringify({
          result: {
            id: getId(),
            type: "CHARGE",
            status: "FAILED",
            providerId: "1234567890",
            transactionId: body.transactionId,
            orderNo: "1234567890",
            reqNo: "1234567890",
            cardNo: path.cardNo,
            cardToken: null,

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
            tranNo: "1234567890",
            tranNo2: "1234567890",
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

    card = addItemCardStorageInMemory(path.cardNo);
  }

  // チャージ量を集計
  const valueCharged = volumeType === "POINT" ? 0 : volume;
  const pointCharged = volumeType === "POINT" ? volume : 0;

  // インメモリにチャージ
  card.basic += valueCharged;
  // card.bonus += volumeType === "BONUS" ? volume : 0;
  // card.coupon += volumeType === "COUPON" ? 0 : volume;
  card.point += pointCharged;

  return new Response(
    JSON.stringify({
      result: {
        id: getId(),
        type: "CHARGE",
        status: "SUCCESS",
        providerId: "1234567890",
        transactionId: body.transactionId,
        orderNo: "1234567890",
        reqNo: "1234567890",
        cardNo: path.cardNo,
        cardToken: null,

        // チャージ量
        volume,
        volumeType,

        // 総量
        valueUsed: 0,
        valueCharged,
        valueBalance: card.basic + card.bonus + card.coupon,
        valueIncentive: 0,
        pointUsed: 0,
        pointCharged,
        pointBalance: card.point,
        pointIncentive: 0,

        // トランザクション結果
        tranNo: "1234567890",
        tranNo2: "1234567890",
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

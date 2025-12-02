import { cardsPathParamSchema } from "@/core/lib/coupon-system/model/cards";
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
} from "../../_core/in-memory";

export type GetCardResponse =
  | TransactionSuccessResponse
  | TransactionErrorResponse;

export async function getCardHandler(request: Request): Promise<Response> {
  // URLからcardNoを取得
  const url = new URL(request.url);
  // パスパラメータを制御
  const segments = url.pathname.split("/");
  const cardsIndex = segments.indexOf("cards");
  const cardNo = segments[cardsIndex + 1];

  const path = parse(cardsPathParamSchema, { cardNo });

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
            transactionId: "1234567890",
            orderNo: "1234567890",
            reqNo: "1234567890",
            cardNo: path.cardNo,
            cardToken: null,

            // チャージ量
            volume: 0,
            volumeType: "VALUE",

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

  return new Response(
    JSON.stringify({
      result: {
        id: getId(),
        type: "CHARGE",
        status: "SUCCESS",
        providerId: "1234567890",
        transactionId: "1234567890",
        orderNo: "1234567890",
        reqNo: "1234567890",
        cardNo: path.cardNo,
        cardToken: null,

        // チャージ量
        volume: 0,
        volumeType: "VALUE",

        // 総量
        valueUsed: 0,
        valueCharged: 0,
        valueBalance: card.basic + card.bonus + card.coupon,
        valueIncentive: 0,
        pointUsed: 0,
        pointCharged: 0,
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
      expired: {
        valueExpire: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        pointExpire: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
      },
    } satisfies TransactionSuccessResponse),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

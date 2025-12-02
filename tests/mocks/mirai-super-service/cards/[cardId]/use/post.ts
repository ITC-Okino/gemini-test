import {
  cardsPathParamSchema,
  postUseSchema,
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

export type PostUseResponse =
  | TransactionSuccessResponse
  | TransactionErrorResponse;

export async function postUseHandler(request: Request): Promise<Response> {
  // URLからcardNoを取得
  const url = new URL(request.url);
  const segments = url.pathname.split("/");
  const cardsIndex = segments.indexOf("cards");
  const cardNo = segments[cardsIndex + 1];

  const path = parse(cardsPathParamSchema, { cardNo });
  const body = parse(postUseSchema, await request.json());

  const volume = body.volume || 0;
  const volumeType = body.volumeType || "VALUE";

  let card = cardStorageInMemory.get(path.cardNo);

  if (!card) {
    if (isTest) {
      return new Response(
        JSON.stringify({
          result: {
            id: getId(),
            type: "USE",
            status: "FAILED",
            providerId: "1234567890",
            transactionId: body.transactionId,
            orderNo: "1234567890",
            reqNo: "1234567890",
            cardNo: path.cardNo,
            cardToken: null,

            volume,
            volumeType,

            valueUsed: 0,
            valueCharged: 0,
            valueBalance: 0,
            valueIncentive: 0,
            pointUsed: 0,
            pointCharged: 0,
            pointBalance: 0,
            pointIncentive: 0,

            tranNo: "1234567890",
            tranNo2: "1234567890",
            originalErrorCode: "501",
            originalErrorMessage: "存在しないカード番号または PIN が不正です。",
            timeoutAt: null,

            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        } satisfies TransactionErrorResponse),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    card = addItemCardStorageInMemory(path.cardNo);
  }

  // 使用量を集計
  const valueUsed = volumeType === "POINT" ? 0 : volume;
  const pointUsed = volumeType === "POINT" ? volume : 0;

  // インメモリから使用分を減算
  card.basic -= valueUsed;
  card.point -= pointUsed;

  return new Response(
    JSON.stringify({
      result: {
        id: getId(),
        type: "USE",
        status: "SUCCESS",
        providerId: "1234567890",
        transactionId: body.transactionId,
        orderNo: "1234567890",
        reqNo: "1234567890",
        cardNo: path.cardNo,
        cardToken: null,

        volume,
        volumeType,

        valueUsed,
        valueCharged: 0,
        valueBalance: card.basic + card.bonus + card.coupon,
        valueIncentive: 0,
        pointUsed,
        pointCharged: 0,
        pointBalance: card.point,
        pointIncentive: 0,

        tranNo: "1234567890",
        tranNo2: "1234567890",
        originalErrorCode: null,
        originalErrorMessage: null,
        timeoutAt: null,

        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    } satisfies TransactionSuccessResponse),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

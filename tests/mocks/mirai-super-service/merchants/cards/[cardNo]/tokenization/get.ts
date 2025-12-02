import { cardsPathParamSchema } from "@/core/lib/coupon-system/model/cards";
import { DateTime } from "@/core/lib/date";
import { isTest } from "@/core/lib/utils/process";
import { parse } from "valibot";
import {
  addItemCardStorageInMemory,
  cardStorageInMemory,
} from "../../../../_core/in-memory";

export type TokenizationSuccessResponse = {
  result: {
    status: "SUCCESS";
    token: string;
    expirationDate: string;
  };
};

export type TokenizationErrorResponse = {
  result: {
    status: "FAILED";
    originalErrorCode: string;
    originalErrorMessage: string;
  };
};

export type TokenizationResponse =
  | TokenizationSuccessResponse
  | TokenizationErrorResponse;

/** ランダムな文字列を生成
 * @param length 生成する文字列の長さ
 * @param includeHyphen ハイフンを含めるかどうか
 */
function generateRandomAlphanumeric(
  length: number,
  includeHyphen = false,
): string {
  const chars = includeHyphen
    ? "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-"
    : "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length)),
  ).join("");
}

export async function getTokenizationHandler(
  request: Request,
): Promise<Response> {
  const url = new URL(request.url);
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
            status: "FAILED",
            originalErrorCode: "E12010",
            originalErrorMessage: "トークンが不正です。",
          },
        } satisfies TokenizationErrorResponse),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    card = addItemCardStorageInMemory(path.cardNo);
  }

  const token = path.cardNo + generateRandomAlphanumeric(8);
  const cardToken = addItemCardStorageInMemory(path.cardNo);

  if (!cardToken) {
    return new Response(
      JSON.stringify({
        result: {
          status: "FAILED",
          originalErrorCode: "E12010",
          originalErrorMessage: "トークン化に失敗しました。",
        },
      } satisfies TokenizationErrorResponse),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  return new Response(
    JSON.stringify({
      result: {
        status: "SUCCESS",
        token,
        expirationDate: DateTime.now().plus(5).toISO(),
      },
    } satisfies TokenizationSuccessResponse),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    },
  );
}

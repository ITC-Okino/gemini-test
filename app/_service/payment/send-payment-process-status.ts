import { logger } from "@/core/lib/logger";
import PartySocket from "partysocket";
import { parse } from "valibot";
import { PaymentProcessStatusPayloadSchema } from "../../../party/model";
import type { PaymentProcessStatusPayloadInput } from "../../../party/model";
import type { PartyRequestMessage } from "../../../party/types";

/**
 * 決済処理の情報を送信する。
 */
export async function sendPaymentProcessStatus(
  props: PaymentProcessStatusPayloadInput,
) {
  try {
    const payload = parse(PaymentProcessStatusPayloadSchema, props);

    // 決済処理の情報を送信する
    const result = await PartySocket.fetch(
      {
        host: process.env.NEXT_PUBLIC_PARTYKIT_HOST,
        room: `payment-process-status:${props.paymentUserAccountId}`,
      },
      {
        method: "POST",
        body: JSON.stringify({
          type: "PAYMENT_PROCESS_STATUS",
          data: payload,
        } satisfies PartyRequestMessage),
      },
    );

    return result;

    // ↓ エラー時はログを出力する
  } catch (error) {
    logger.error("決済処理の情報を送信に失敗しました", {}, error as Error);
    return null;
  }
}

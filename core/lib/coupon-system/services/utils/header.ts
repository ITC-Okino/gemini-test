import type { InferInput } from "valibot";
import type {
  commonHeaderSchema,
  valuecardHeaderSchema,
  valuegatewayHeaderSchema,
  valuegatewayTokenHeaderSchema,
} from "../../model/request";
import type { PaymentAPIType } from "../../types";
import { paymentConnection } from "./connection";

/**
 * 決済に関するヘッダーを取得する。
 */
export function getPaymentAPIHeader(type: PaymentAPIType) {
  const connection = paymentConnection;

  const commonHeader: InferInput<typeof commonHeaderSchema> = {
    "content-type": "application/json",
    authorization: `Bearer ${connection.accessKey}`,
    // "x-client-version": "1.0.0",
  };

  if (type === "valuecard") {
    return {
      ...commonHeader,
      "x-valuecard-access-key": connection.valuecardAccessKey,
    } satisfies InferInput<typeof valuecardHeaderSchema>;
  }

  if (type === "valuegateway") {
    return {
      ...commonHeader,
      "x-value-gateway-auth-key": connection.valuegatewayAuthKey,
      "x-value-gateway-auth-token": connection.valuegatewayAuthToken,
    } satisfies InferInput<typeof valuegatewayHeaderSchema>;
  }

  if (type === "valuegateway-token") {
    return {
      ...commonHeader,
      "x-token-system-auth-id": connection.valuegatewayTokenAuthId,
      "x-token-system-auth-key": connection.valuegatewayTokenAuthKey,
    } satisfies InferInput<typeof valuegatewayTokenHeaderSchema>;
  }

  if (type === "toppan") {
    throw new Error("凸版は未実装です");
  }

  throw new Error("API の種別が不正です。");
}

/**
 * 決済に関するヘッダーを取得する。（加盟店向け）
 */
export function getPaymentAPIHeaderWithToken(
  type: PaymentAPIType,
  cardToken: string,
) {
  return {
    ...getPaymentAPIHeader(type),
    "x-vgw-card-token": cardToken,
  };
}

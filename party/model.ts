import {
  type InferInput,
  type InferOutput,
  boolean,
  literal,
  object,
  optional,
  string,
  union,
} from "valibot";

/**
 * 決済処理の情報。
 */
export const PaymentProcessStatusPayloadSchema = object({
  paymentOrderId: string(),
  pointRewardPaymentOrderId: optional(string()),
  paymentUserAccountId: string(),
  paymentType: union([
    literal("PAY"),
    literal("CHARGE"),
    literal("POINT_REWARD_USE"),
  ]),
  paymentStatus: union([
    literal("PROCESSING"),
    literal("SUCCESS"),
    literal("FAILED"),
    literal("UNEXPECTED_ERROR"),
  ]),
  paymentHasTimeout: optional(boolean()),
  paymentErrorMessage: optional(string()),
});

export type PaymentProcessStatusPayloadInput = InferInput<
  typeof PaymentProcessStatusPayloadSchema
>;

export type PaymentProcessStatusPayload = InferOutput<
  typeof PaymentProcessStatusPayloadSchema
>;

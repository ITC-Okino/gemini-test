import { type InferInput, object, string } from "valibot";

export const ApplyPaymentRewardCouponModel = object({
  paymentOrderId: string(),
  storeId: string(),
});

export type ApplyPaymentRewardCoupon = InferInput<
  typeof ApplyPaymentRewardCouponModel
>;

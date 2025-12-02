import { type InferInput, object, string } from "valibot";

export const ApplyPaymentRewardCouponModel = object({
  paymentId: string(),
  paymentOrderId: string(),
  storeId: string(),
  userId: string(),
});

export type ApplyPaymentRewardCoupon = InferInput<
  typeof ApplyPaymentRewardCouponModel
>;

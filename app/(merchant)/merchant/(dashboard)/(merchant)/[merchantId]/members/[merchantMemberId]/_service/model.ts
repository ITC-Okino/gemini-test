import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { type InferOutput, enum_, object } from "valibot";

export const ChangeMerchantMemberActiveModel = object({
  id: cuidSchema,
  merchantId: cuidSchema,
  status: enum_(ActiveStatusEnum),
});

export type ChangeMerchantMemberActiveModelType = InferOutput<
  typeof ChangeMerchantMemberActiveModel
>;

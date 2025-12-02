import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import {
  cardTokenSchema,
  paymentTransactionVolumeSchema,
} from "@/core/lib/valibot/schemas/settlement";
import { type InferInput, object } from "valibot";

/**
 * MPM 決済の入力値のスキーマ。
 */
export const chargeCPMInputSchema = object({
  storeId: cuidSchema,
  volume: paymentTransactionVolumeSchema,
  cardToken: cardTokenSchema,
});

/**
 * MPM 決済を実行するアクションの入力値の型。
 */
export type ChargeCPMActionInput = InferInput<typeof chargeCPMInputSchema>;

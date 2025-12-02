import { cuidSchema } from "@/core/lib/valibot/schemas/basic";
import { paymentTransactionVolumeSchema } from "@/core/lib/valibot/schemas/settlement";
import {
  type InferInput,
  boolean,
  forward,
  number,
  object,
  partialCheck,
  pipe,
} from "valibot";

/**
 * MPM 決済の入力値のスキーマ。
 */
export const payMPMInputSchema = pipe(
  object({
    paymentOrderId: cuidSchema,
    merchantStoreId: cuidSchema,
    volume: paymentTransactionVolumeSchema,
    valueBalance: number(),
    pointBalance: number(),
    shouldUsePoint: boolean(),
  }),
  forward(
    partialCheck(
      // shouldUsePoint が false の場合 volume が valueBalance 以下であることをチェック
      // shouldUsePoint が true の場合 volume が valueBalance + pointBalance 以下であることをチェック
      [["shouldUsePoint"], ["volume"], ["pointBalance"], ["valueBalance"]],
      (input) => {
        const balance = input.shouldUsePoint
          ? input.valueBalance + input.pointBalance
          : input.valueBalance;
        return input.volume <= balance;
      },
      "残高が不足しています",
    ),
    ["volume"],
  ),
);

/**
 * MPM 決済を実行するアクションの入力値の型。
 */
export type PayMPMActionInput = InferInput<typeof payMPMInputSchema>;

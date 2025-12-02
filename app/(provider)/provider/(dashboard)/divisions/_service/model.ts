import {
  cuidSchema,
  customIdSchema,
  nameSchema,
} from "@/core/lib/valibot/schemas/basic";

import {
  type InferOutput,
  forwardAsync,
  nullish,
  object,
  optional,
  partialCheckAsync,
  pipeAsync,
  string,
} from "valibot";
import { checkUniqueCustomIdAction } from "./check-unique-customId-action";

const uniqueCustomIdError = "部門IDが重複しています";

const ProviderDivisionBaseSchema = object({
  // 部門カスタムID
  customId: customIdSchema,
  // 部門名
  name: nameSchema,
  // 署名
  signature: optional(
    object({
      /** 署名 */
      content: nullish(string()),
    }),
  ),
});

/**
 * 部門を新規作成するためのモデル
 */
export const CreateProviderDivisionModel = pipeAsync(
  ProviderDivisionBaseSchema,
  forwardAsync(
    partialCheckAsync(
      [["customId"]],
      (input) => checkUniqueCustomIdAction(input.customId),
      uniqueCustomIdError,
    ),
    ["customId"],
  ),
);

export type CreateProviderDivisionModelType = InferOutput<
  typeof CreateProviderDivisionModel
>;

/**
 * 部門を更新するためのモデル
 */
export const UpdateProviderDivisionModel = pipeAsync(
  object({
    id: cuidSchema,
    // 部門カスタムID
    customId: optional(CreateProviderDivisionModel.entries.customId),
    // 部門名
    name: optional(CreateProviderDivisionModel.entries.name),
    // 署名
    signature: optional(CreateProviderDivisionModel.entries.signature),
  }),
  forwardAsync(
    partialCheckAsync(
      [["customId"]],
      async (input) =>
        input.customId ? await checkUniqueCustomIdAction(input.customId) : true,
      uniqueCustomIdError,
    ),
    ["customId"],
  ),
);

export type UpdateProviderDivisionModelType = InferOutput<
  typeof UpdateProviderDivisionModel
>;

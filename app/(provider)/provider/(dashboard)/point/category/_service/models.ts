import {
  cuidSchema,
  nameSchema,
  requiredDescriptionSchema,
} from "@/core/lib/valibot/schemas/basic";
import {
  type InferOutput,
  array,
  forwardAsync,
  object,
  optional,
  partialCheckAsync,
  pipeAsync,
} from "valibot";
import { checkUniquePointCategoryNameAction } from "./check-unique-point-category-name-action";

const uniquePointCategoryNameError = "ポイント種別名が重複しています";

/**
 * ポイント種別を追加するためのモデル
 */
export const CreatePointCategoryModel = pipeAsync(
  object({
    // ポイント種別名
    name: nameSchema,
    // ポイント種別説明
    description: requiredDescriptionSchema,
  }),
  forwardAsync(
    partialCheckAsync(
      [["name"]],
      (input) => checkUniquePointCategoryNameAction(input.name),
      uniquePointCategoryNameError,
    ),
    ["name"],
  ),
);

// type
export type CreatePointCategoryModelType = InferOutput<
  typeof CreatePointCategoryModel
>;

/**
 * ポイント種別を更新するためのモデル
 */
export const UpdatePointCategoryModel = pipeAsync(
  object({
    id: cuidSchema,
    // ポイント種別名
    name: optional(nameSchema),
    // ポイント種別説明
    description: optional(requiredDescriptionSchema),
  }),
  forwardAsync(
    partialCheckAsync(
      [["id"], ["name"]],
      (input) =>
        input.name
          ? checkUniquePointCategoryNameAction(input.name, {
              excludeId: input.id,
            })
          : true,
      uniquePointCategoryNameError,
    ),
    ["name"],
  ),
);

// type
export type UpdatePointCategoryModelType = InferOutput<
  typeof UpdatePointCategoryModel
>;

/**
 * ポイント種別を並び替えるためのモデル
 * cuidの配列
 */
export const ReorderPointCategoryModel = array(cuidSchema);

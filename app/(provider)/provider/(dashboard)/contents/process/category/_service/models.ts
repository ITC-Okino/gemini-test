import { cuidSchema, nameSchema } from "@/core/lib/valibot/schemas/basic";
import {
  type InferOutput,
  array,
  forwardAsync,
  nullish,
  object,
  optional,
  partialCheckAsync,
  pipeAsync,
} from "valibot";
import { BaseDisplayTargetModel } from "../../../_service/model";
import { checkUniqueName } from "./check-unique-action";

const uniqueNameError = "既に使用されているカテゴリ名です。";

/**
 * 手続きカテゴリを追加するためのモデル
 */
export const CreateContentsProcessCategoryModel = pipeAsync(
  object({
    // カテゴリ名
    name: nameSchema,
    // 表示範囲の設定
    displayTarget: BaseDisplayTargetModel,
  }),
  forwardAsync(
    partialCheckAsync(
      [["name"]],
      (input) => checkUniqueName(input.name),
      uniqueNameError,
    ),
    ["name"],
  ),
);

export type CreateContentsProcessCategoryModelType = InferOutput<
  typeof CreateContentsProcessCategoryModel
>;

/**
 * 手続きカテゴリを更新するためのモデル
 */
export const UpdateContentsProcessCategoryModel = pipeAsync(
  object({
    // ID
    id: cuidSchema,
    // カテゴリ名
    name: optional(nameSchema),
    // 表示範囲の設定
    displayTarget: nullish(BaseDisplayTargetModel),
  }),
  forwardAsync(
    partialCheckAsync(
      [["name"]],
      (input) => (input.name ? checkUniqueName(input.name) : true),
      uniqueNameError,
    ),
    ["name"],
  ),
);

export type UpdateContentsProcessCategoryModelType = InferOutput<
  typeof UpdateContentsProcessCategoryModel
>;

/**
 * 手続きカテゴリを並び替えるためのモデル
 */
export const ReorderContentsProcessCategoryModel = array(cuidSchema);

export type ReorderContentsProcessCategoryModelType = InferOutput<
  typeof ReorderContentsProcessCategoryModel
>;

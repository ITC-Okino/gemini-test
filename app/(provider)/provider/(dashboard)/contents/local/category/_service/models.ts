import {
  cuidSchema,
  descriptionSchema,
  nameSchema,
  slugSchema,
} from "@/core/lib/valibot/schemas/basic";
import {
  type InferOutput,
  array,
  forwardAsync,
  nullish,
  object,
  optional,
  partialCheckAsync,
  pipeAsync,
  string,
} from "valibot";
import { checkUniqueName, checkUniqueSlug } from "./check-unique-action";

const uniqueSlugError = "既に使用されているスラッグです。";
const uniqueNameError = "既に使用されているカテゴリ名です。";

/**
 * 地域情報カテゴリを追加するためのモデル
 */
export const CreateContentsLocalCategoryModel = pipeAsync(
  object({
    // カテゴリ名
    name: nameSchema,
    // スラッグ
    slug: slugSchema,
    // カテゴリ画像
    image: string("カテゴリ画像を選択してください。"),
    // 説明文
    description: optional(descriptionSchema),
  }),
  forwardAsync(
    partialCheckAsync(
      [["slug"]],
      (input) => checkUniqueSlug(input.slug),
      uniqueSlugError,
    ),
    ["slug"],
  ),
  forwardAsync(
    partialCheckAsync(
      [["name"]],
      (input) => checkUniqueName(input.name),
      uniqueNameError,
    ),
    ["name"],
  ),
);

// type
export type CreateContentsLocalCategoryModelType = InferOutput<
  typeof CreateContentsLocalCategoryModel
>;

/**
 * 地域情報カテゴリを更新するためのモデル
 */
export const UpdateContentsLocalCategoryModel = pipeAsync(
  object({
    // ID
    id: cuidSchema,
    // カテゴリ名
    name: optional(nameSchema),
    // スラッグ
    slug: optional(slugSchema),
    // カテゴリ画像
    image: optional(string("カテゴリ画像を選択してください。")),
    // 説明文
    description: nullish(descriptionSchema),
  }),
  forwardAsync(
    partialCheckAsync(
      [["slug"]],
      (input) => (input.slug ? checkUniqueSlug(input.slug) : true),
      uniqueSlugError,
    ),
    ["slug"],
  ),
  forwardAsync(
    partialCheckAsync(
      [["name"]],
      (input) => (input.name ? checkUniqueName(input.name) : true),
      uniqueNameError,
    ),
    ["name"],
  ),
);

// type
export type UpdateContentsLocalCategoryModelType = InferOutput<
  typeof UpdateContentsLocalCategoryModel
>;

/**
 * 地域情報カテゴリを並び替えるためのモデル
 * cuidの配列
 */
export const ReorderContentsLocalCategoryModel = array(cuidSchema);

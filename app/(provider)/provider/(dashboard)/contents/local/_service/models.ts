import {
  nameSchema,
  requiredDescriptionSchema,
  slugSchema,
} from "@/core/lib/valibot/schemas/basic";
import {
  urlSchema,
  urlSchemaWithOptional,
} from "@/core/lib/valibot/schemas/url";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import {
  type InferOutput,
  enum as enum_,
  forwardAsync,
  intersect,
  nullish,
  object,
  optional,
  partialCheckAsync,
  pipeAsync,
  string,
} from "valibot";
import { BaseDisplayTargetModel } from "../../_service/model";
import { checkUniqueSlug } from "./check-unique-action";

const uniqueSlugError = "既に使用されているスラッグです。";

/**
 * 表示範囲の設定モデル
 */
const DisplayTargetModel = intersect([BaseDisplayTargetModel]);

/**
 * 地域情報本文モデル
 */
const LocalBodyModel = object({
  /** 本文（リッチテキストのblobのURL） */
  content: nullish(string()),
  /** 概要 （テキストでの本文の頭100文字） */
  heading: optional(string()),
});

/**
 * 地域情報登録モデル
 */
export const CreateLocalModel = pipeAsync(
  object({
    /** タイトル */
    title: nameSchema,
    /** 一覧用テキスト */
    description: requiredDescriptionSchema,
    /** スラッグ */
    slug: slugSchema,
    /** カテゴリID */
    categoryId: optional(string()),
    /** メイン画像 */
    image: urlSchema,
    /** 遷移先URL */
    linkUrl: optional(urlSchemaWithOptional),
    /** 本文 */
    body: optional(LocalBodyModel),
    /** 表示範囲の設定 */
    displayTarget: DisplayTargetModel,
  }),
  forwardAsync(
    // スラッグのユニーク性をチェックする
    partialCheckAsync(
      [["slug"]],
      (input) => checkUniqueSlug(input.slug),
      uniqueSlugError,
    ),
    ["slug"],
  ),
);

export type CreateLocalModelType = InferOutput<typeof CreateLocalModel>;

/**
 * 地域情報更新モデル
 */
export const UpdateLocalModel = pipeAsync(
  object({
    /** ID */
    id: string(),
    /** タイトル */
    title: optional(nameSchema),
    /** 一覧用テキスト */
    description: optional(requiredDescriptionSchema),
    /** スラッグ */
    slug: optional(slugSchema),
    /** カテゴリID */
    categoryId: optional(string()),
    /** メイン画像 */
    image: optional(urlSchema),
    /** 遷移先URL */
    linkUrl: optional(urlSchemaWithOptional),
    /** 本文 */
    body: optional(LocalBodyModel),
    /** 表示範囲の設定 */
    displayTarget: nullish(DisplayTargetModel),
  }),
  forwardAsync(
    // スラッグのユニーク性をチェックする
    partialCheckAsync(
      [["slug"]],
      (input) => (input.slug ? checkUniqueSlug(input.slug) : true),
      uniqueSlugError,
    ),
    ["slug"],
  ),
);

export type UpdateLocalModelType = InferOutput<typeof UpdateLocalModel>;

/**
 * 地域情報ステータス切り替えモデル
 */
export const ToggleLocalStatusModel = object({
  /** ID */
  id: string(),
  /** ステータス */
  status: enum_(ContentsStatusEnum),
});

export type ToggleLocalStatusModelType = InferOutput<
  typeof ToggleLocalStatusModel
>;

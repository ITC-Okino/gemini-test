import { nameSchema, slugSchema } from "@/core/lib/valibot/schemas/basic";
import { urlSchemaWithOptional } from "@/core/lib/valibot/schemas/url";
import {
  ContentsStatusEnum,
  SearchConditionEnum,
} from "@/db/schema/contents.enum";
import {
  type InferOutput,
  enum as enum_,
  forwardAsync,
  intersect,
  nullish,
  number,
  object,
  optional,
  partialCheckAsync,
  pipe,
  pipeAsync,
  string,
} from "valibot";
import { BaseDisplayTargetModel } from "../../_service/model";
import { checkUniqueSlug } from "./check-unique-action";

const uniqueSlugError = "既に使用されているスラッグです。";

/**
 * 表示範囲の設定モデル
 */
const DisplayTargetModel = intersect([
  pipe(
    object({
      /** 優先表示期間（日数） */
      priorityPeriod: number("優先表示期間が選択されていません"),
      /** 検索条件 */
      searchCondition: optional(enum_(SearchConditionEnum)),
    }),
  ),
  BaseDisplayTargetModel,
]);

/**
 * お知らせ本文モデル
 */
const InformationBodyModel = object({
  /** 本文（リッチテキストのblobのURL） */
  content: nullish(string()),
  /** 概要 （テキストでの本文の頭100文字） */
  heading: nullish(string()),
});

/**
 * お知らせ登録モデル
 */
export const CreateInformationModel = pipeAsync(
  object({
    /** タイトル */
    title: nameSchema,
    /** スラッグ */
    slug: slugSchema,
    /** 遷移先URL */
    linkUrl: optional(urlSchemaWithOptional),
    /** 本文 */
    body: InformationBodyModel,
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

/**
 * お知らせ更新モデル
 */
export const UpdateInformationModel = pipeAsync(
  object({
    /** ID */
    id: string(),
    /** タイトル */
    title: optional(nameSchema),
    /** スラッグ */
    slug: optional(slugSchema),
    /** 遷移先URL */
    linkUrl: optional(urlSchemaWithOptional),
    /** 本文 */
    body: optional(InformationBodyModel),
    /** 概要 */
    heading: optional(string()),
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

/**
 * お知らせステータス切り替えモデル
 */
export const ToggleInformationStatusModel = object({
  /** ID */
  id: string(),
  /** ステータス */
  status: enum_(ContentsStatusEnum),
});

export type CreateInformationModelType = InferOutput<
  typeof CreateInformationModel
>;
export type UpdateInformationModelType = InferOutput<
  typeof UpdateInformationModel
>;
export type ToggleInformationStatusModelType = InferOutput<
  typeof ToggleInformationStatusModel
>;

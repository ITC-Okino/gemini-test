import { nameSchema } from "@/core/lib/valibot/schemas/basic";
import { urlSchema } from "@/core/lib/valibot/schemas/url";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import {
  type InferOutput,
  boolean,
  enum as enum_,
  intersect,
  nullish,
  number,
  object,
  optional,
  pipeAsync,
  string,
} from "valibot";
import { BaseDisplayTargetModel } from "../../_service/model";

/**
 * 表示範囲の設定モデル
 */
const DisplayTargetModel = intersect([BaseDisplayTargetModel]);

/**
 * 手続き情報登録モデル
 */
export const CreateProcessModel = pipeAsync(
  object({
    /** タイトル */
    title: nameSchema,
    /** カテゴリID */
    categoryId: string("カテゴリを選択してください。"),
    /** アイコン画像 */
    iconUrl: optional(urlSchema),
    /** 遷移先URL */
    linkUrl: urlSchema,
    /** よく利用される手続きフラグ */
    frequentlyUsed: optional(boolean()),
    /** 表示順位 */
    displayOrder: nullish(number()),
    /** 表示範囲の設定 */
    displayTarget: DisplayTargetModel,
  }),
);

export type CreateProcessModelType = InferOutput<typeof CreateProcessModel>;

/**
 * 手続き情報更新モデル
 */
export const UpdateProcessModel = pipeAsync(
  object({
    /** ID */
    id: string(),
    /** タイトル */
    title: optional(nameSchema),
    /** カテゴリID */
    categoryId: optional(string()),
    /** アイコン画像 */
    iconUrl: nullish(urlSchema),
    /** 遷移先URL */
    linkUrl: optional(urlSchema),
    /** よく利用される手続きフラグ */
    frequentlyUsed: optional(boolean()),
    /** 表示順位 */
    displayOrder: nullish(number()),
    /** 表示範囲の設定 */
    displayTarget: nullish(DisplayTargetModel),
  }),
);

export type UpdateProcessModelType = InferOutput<typeof UpdateProcessModel>;

/**
 * 手続き情報ステータス切り替えモデル
 */
export const ToggleProcessStatusModel = object({
  /** ID */
  id: string(),
  /** ステータス */
  status: enum_(ContentsStatusEnum),
});

export type ToggleProcessStatusModelType = InferOutput<
  typeof ToggleProcessStatusModel
>;

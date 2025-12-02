import { boolean, minLength, object, optional, pipe, string } from "valibot";
import type { InferOutput } from "valibot";

// #############
// ## Create ##
// #############

/**
 * ミニアプリ作成のスキーマ。
 */
export const CreateMiniAppModel = object({
  /** ミニアプリ名 */
  name: pipe(string(), minLength(1, "ミニアプリ名を入力してください")),
  /** リダイレクトURL */
  redirectURLs: pipe(
    string(),
    minLength(1, "リダイレクトURLを入力してください"),
  ),
});

/**
 * ミニアプリ作成のスキーマの型。
 */
export type CreateMiniAppModelType = InferOutput<typeof CreateMiniAppModel>;

// #############
// ## Update ##
// #############

/**
 * ミニアプリ更新のスキーマ。
 */
export const UpdateMiniAppModel = object({
  /** ID */
  id: pipe(string(), minLength(1)),
  /** ミニアプリ名 */
  name: optional(
    pipe(string(), minLength(1, "ミニアプリ名を入力してください")),
  ),
  /** リダイレクトURL */
  redirectURLs: optional(
    pipe(string(), minLength(1, "リダイレクトURLを入力してください")),
  ),
  /** 無効化フラグ */
  disabled: optional(boolean()),
});

/**
 * ミニアプリ更新のスキーマの型。
 */
export type UpdateMiniAppModelType = InferOutput<typeof UpdateMiniAppModel>;

// #################
// ## Status Change ##
// #################

/**
 * ミニアプリのステータス変更のスキーマ。
 */
export const ChangeMiniAppStatusModel = object({
  /** ID */
  id: pipe(string(), minLength(1)),
  /** 無効化フラグ */
  disabled: boolean(),
});

/**
 * ミニアプリのステータス変更のスキーマの型。
 */
export type ChangeMiniAppStatusModelType = InferOutput<
  typeof ChangeMiniAppStatusModel
>;

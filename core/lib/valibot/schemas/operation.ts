/**
 * オペレーションのスキーマを定義する。
 */
import "../i18n";

import { type InferOutput, picklist } from "valibot";

/**
 * 配列形式のオペレーションのスキーマ。
 * 通常のスキーマに Merge して利用する。
 */
export const arrayOperationSchema = picklist(["append", "remove", "update"]);
export type ArrayOperationSchemaType = InferOutput<typeof arrayOperationSchema>;

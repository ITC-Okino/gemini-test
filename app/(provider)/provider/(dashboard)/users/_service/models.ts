import { cuidSchema, nameSchema } from "@/core/lib/valibot/schemas/basic";
import { yearMonthDateSchema } from "@/core/lib/valibot/schemas/date";
import { hiraganaSchema } from "@/core/lib/valibot/schemas/kana";
import {
  addressSchema,
  telStrictSchema,
} from "@/core/lib/valibot/schemas/personal";
import { ActiveStatusEnum, GenderEnum } from "@/db/schema";
import { type InferOutput, enum_, nullish, object, optional } from "valibot";

/**
 * 利用者のアクティブ状態を更新する際のモデル
 */
export const ChangeUserAccountActiveModel = object({
  id: cuidSchema,

  // ステータス
  status: enum_(ActiveStatusEnum),
});
export type ChangeUserAccountActiveModelType = InferOutput<
  typeof ChangeUserAccountActiveModel
>;

/**
 * 利用者を更新する際のモデル
 */
export const UpdateUserAccountModel = object({
  id: cuidSchema,
  // 氏名
  name: nameSchema,
  // 氏名（ふりがな）
  kana: optional(hiraganaSchema),
  // 住民票の住所
  address: optional(addressSchema),
  // 電話番号
  tel: optional(telStrictSchema),
  // 生年月日
  dateOfBirth: optional(yearMonthDateSchema),
  // 性別
  gender: nullish(enum_(GenderEnum)),
});

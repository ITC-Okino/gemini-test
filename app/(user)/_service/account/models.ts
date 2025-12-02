import { cuidSchema, nameSchema } from "@/core/lib/valibot/schemas/basic";
import { yearMonthDateSchema } from "@/core/lib/valibot/schemas/date";
import { hiraganaSchema } from "@/core/lib/valibot/schemas/kana";
import {
  addressSchema,
  telStrictSchema,
  userChildrenSchema,
} from "@/core/lib/valibot/schemas/personal";
import { booleanSchema, intSchema } from "@/core/lib/valibot/schemas/primitive";
import { cardNoSchema } from "@/core/lib/valibot/schemas/settlement";
import { GenderOptions } from "@/db/schema";
import { YesNoUnsetEnum } from "@/db/schema/contents.enum";
import {
  type InferOutput,
  enum_,
  literal,
  nullish,
  object,
  optional,
  picklist,
  record,
  string,
} from "valibot";

/**
 * 利用者を新規作成する際のモデル
 */
export const CreateUserAccountModel = object({
  // 氏名
  name: nameSchema,
  // 氏名（ふりがな）
  kana: hiraganaSchema,
  // 住民票の住所
  address: object({
    // 郵便番号
    zip: addressSchema.entries.zip,
    // 都道府県
    prefecture: addressSchema.entries.prefecture,
    // 市区町村
    city: addressSchema.entries.city,
    // 番地・建物名
    address1: addressSchema.entries.address1,
  }),
  // 電話番号
  tel: telStrictSchema,
  // 生年月日
  dateOfBirth: yearMonthDateSchema,
  // 性別
  gender: picklist(GenderOptions, "性別が選択されていません。"),
  // 利用規約とプライバシーポリシーへの同意
  agreeToTerms: literal(
    true,
    "利用規約とプライバシーポリシーに同意してください。",
  ),
});

export type CreateUserAccountModelType = InferOutput<
  typeof CreateUserAccountModel
>;

/**
 * 利用者を更新する際のモデル
 */
export const UpdateUserAccountModel = object({
  id: cuidSchema,
  // 氏名
  name: optional(nameSchema),
  // 氏名（ふりがな）
  kana: optional(hiraganaSchema),
  // 住民票の住所
  address: optional(addressSchema),
  // 電話番号
  tel: optional(telStrictSchema),
  // 生年月日
  dateOfBirth: optional(yearMonthDateSchema),
  // 性別
  gender: optional(nullish(picklist(GenderOptions))),
});

export type UpdateUserAccountModelType = InferOutput<
  typeof UpdateUserAccountModel
>;

/**
 * 利用者のパーソナル情報を新規作成する際のモデル
 */
export const CreateUserPersonalizationModel = object({
  // お住まいのエリア
  providerArea: nullish(string()),
  // 興味のあるジャンル
  interestedGenres: nullish(record(string(), booleanSchema)),
  // 結婚しているか
  married: nullish(enum_(YesNoUnsetEnum)),
  // 子供の有無
  hasChildren: nullish(enum_(YesNoUnsetEnum)),
  // 子供の属性情報
  userChildren: nullish(userChildrenSchema),
});

export type CreateUserPersonalizationModelType = InferOutput<
  typeof CreateUserPersonalizationModel
>;

/**
 * 利用者のパーソナル情報を更新する際のモデル
 */
export const UpdateUserPersonalizationModel = object({
  id: cuidSchema,
  // お住まいのエリア
  providerArea: nullish(string()),
  // 興味のあるジャンル
  interestedGenres: nullish(record(string(), booleanSchema)),
  // 結婚しているか
  married: nullish(enum_(YesNoUnsetEnum)),
  // 子供の有無
  hasChildren: nullish(enum_(YesNoUnsetEnum)),
  // 子供の属性情報
  userChildren: nullish(userChildrenSchema),
});

export type UpdateUserPersonalizationModelType = InferOutput<
  typeof UpdateUserPersonalizationModel
>;

/**
 * バリューカードの残高照会のモデル
 */
const GetBalanceModel = object({
  cardNo: cardNoSchema,
});

export type GetBalanceModelType = InferOutput<typeof GetBalanceModel>;

/**
 * バリューカードのActivateのモデル
 */
const ActivateModel = object({
  cardNo: cardNoSchema,
});

export type ActivateModelType = InferOutput<typeof ActivateModel>;

/**
 * ポイント利用のモデル
 */
const UseModel = object({
  ...GetBalanceModel.entries,
  type: picklist(["POINT", "AMOUNT"]),
  volume: intSchema,
});

export type UseModelType = InferOutput<typeof UseModel>;

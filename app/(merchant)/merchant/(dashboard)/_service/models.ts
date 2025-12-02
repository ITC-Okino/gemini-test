import {
  cuidSchema,
  customIdSchema,
  descriptionSchema,
  nameSchema,
} from "@/core/lib/valibot/schemas/basic";
import { hiraganaSchema } from "@/core/lib/valibot/schemas/kana";
import {
  addressSchema,
  telStrictSchema,
} from "@/core/lib/valibot/schemas/personal";
import { bankAccountSchema } from "@/core/lib/valibot/schemas/personal-bank";
import { ActiveStatusEnum } from "@/db/enum";
import {
  type InferOutput,
  forwardAsync,
  enum as nativeEnum,
  nullish,
  object,
  omit,
  partial,
  partialCheckAsync,
  pipeAsync,
} from "valibot";
import { checkUniqueCustomIdAction } from "./check-unique-customId-action";

const uniqueCustomIdError = "加盟店IDが重複しています";

/**
 * 加盟店の基本情報のスキーマ
 */
const MerchantBaseSchema = object({
  // 加盟店のカスタムID
  customId: customIdSchema,
  // 加盟店の名前
  name: nameSchema,
  // 代表者氏名
  representative: nameSchema,
  // 代表者氏名（ふりがな）
  representativeKana: hiraganaSchema,
  // 電話番号
  tel: telStrictSchema,
  // 住所情報
  address: addressSchema,
  // 銀行口座情報
  bankAccount: omit(bankAccountSchema, ["id"]),
  // 利用できる店舗端末ID
  terminalIds: nullish(descriptionSchema),
});

/**
 * 加盟店を新規作成するためのモデル
 */
export const CreateMerchantModel = pipeAsync(
  MerchantBaseSchema,
  forwardAsync(
    partialCheckAsync(
      [["customId"]],
      (input) => checkUniqueCustomIdAction(input.customId),
      uniqueCustomIdError,
    ),
    ["customId"],
  ),
);

// type
export type CreateMerchantModelType = InferOutput<typeof CreateMerchantModel>;

/**
 * 加盟店を更新するためのモデル
 */
export const UpdateMerchantModel = object({
  ...partial(omit(MerchantBaseSchema, ["customId"])).entries,
  id: cuidSchema,
});

// type
export type UpdateMerchantModelType = InferOutput<typeof UpdateMerchantModel>;

/**
 * 加盟店のステータスを更新するためのモデル
 */
export const ToggleMerchantStatusModel = object({
  id: cuidSchema,
  status: nativeEnum(ActiveStatusEnum),
});
export type ToggleMerchantStatusModelType = InferOutput<
  typeof ToggleMerchantStatusModel
>;

/** CSVアップロードのモデル: 新規作成 */
export const CsvUploadMerchantCreateModel = object({
  ...CreateMerchantModel.entries,
  status: nativeEnum(ActiveStatusEnum),
});

/** CSVアップロードのモデル: 更新 */
export const CsvUploadMerchantUpdateModel = object({
  ...UpdateMerchantModel.entries,
  status: nativeEnum(ActiveStatusEnum),
});

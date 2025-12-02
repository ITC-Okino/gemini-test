import {
  cuidSchema,
  descriptionSchema,
  emailSchema,
  nameSchema,
  optionalEmailSchema,
} from "@/core/lib/valibot/schemas/basic";
import { positionSchema } from "@/core/lib/valibot/schemas/map";
import {
  addressSchema,
  telStrictSchema,
} from "@/core/lib/valibot/schemas/personal";
import { terminalIdSchema } from "@/core/lib/valibot/schemas/settlement";
import { urlSchema } from "@/core/lib/valibot/schemas/url";
import { MerchantStoreGenreEnum } from "@/db/schema/merchant.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import {
  type InferOutput,
  enum_,
  forwardAsync,
  literal,
  minLength,
  nullish,
  object,
  optional,
  partialCheckAsync,
  pipe,
  pipeAsync,
  string,
  union,
} from "valibot";
import { checkUniqueEmailAction } from "./check-unique-email-action";
import { checkUniqueTerminalIdAction } from "./check-unique-terminal-id-action";

const uniqueEmailError = "既に使用されているメールアドレスです";
const uniqueTerminalIdError = "既に使用されている端末IDです";

/**
 * 加盟店店舗を新規作成するためのベーススキーマ
 */
export const CreateMerchantStoreModel = pipeAsync(
  object({
    // 加盟店ID
    merchantId: cuidSchema,
    // アカウントメール
    accountEmail: emailSchema,
    // 店舗名
    name: nameSchema,
    // 店舗ジャンル
    genre: enum_(MerchantStoreGenreEnum, "ジャンルを選択してください"),
    // 説明
    description: pipe(
      descriptionSchema,
      minLength(1, "1文字以上で入力してください。"),
    ),
    // 住所
    address: addressSchema,
    // Google Map URL
    googleMapUrl: urlSchema,
    // 位置情報
    mapPosition: positionSchema,
    // アクセス
    access: optional(string()),
    // 電話番号
    tel: telStrictSchema,
    // 問い合わせ先メールアドレス
    email: optional(optionalEmailSchema),
    // 端末ID
    terminalId: terminalIdSchema,
    // 店舗URL
    url: optional(union([urlSchema, literal("")])),
    // 定休日
    closedDay: optional(string()),
    // 営業時間
    businessHours: optional(string()),
  }),
  forwardAsync(
    partialCheckAsync(
      [["merchantId"], ["accountEmail"]],
      (input) => checkUniqueEmailAction(input.merchantId, input.accountEmail),
      uniqueEmailError,
    ),
    ["accountEmail"],
  ),
  forwardAsync(
    partialCheckAsync(
      [["merchantId"], ["terminalId"]],
      (input) =>
        checkUniqueTerminalIdAction(input.merchantId, input.terminalId),
      uniqueTerminalIdError,
    ),
    ["terminalId"],
  ),
);
export type CreateMerchantStoreModelType = InferOutput<
  typeof CreateMerchantStoreModel
>;

const createEntries = CreateMerchantStoreModel.entries;

/**
 * 加盟店店舗を更新するためのベーススキーマ
 */
export const UpdateMerchantStoreModel = pipeAsync(
  object({
    // 店舗ID
    id: cuidSchema,
    // 加盟店ID
    merchantId: createEntries.merchantId,
    // アカウントメール
    accountEmail: optional(createEntries.accountEmail),
    // 店舗名
    name: optional(createEntries.name),
    // 店舗ジャンル
    genre: optional(createEntries.genre),
    // 説明
    description: optional(createEntries.description),
    // 住所
    address: optional(createEntries.address),
    // Google Map URL
    googleMapUrl: optional(createEntries.googleMapUrl),
    // 位置情報
    mapPosition: optional(createEntries.mapPosition),
    // アクセス
    access: nullish(createEntries.access),
    // 電話番号
    tel: optional(createEntries.tel),
    // 問い合わせ先メールアドレス
    email: nullish(createEntries.email),
    // 端末ID
    terminalId: optional(createEntries.terminalId),
    // 店舗URL
    url: nullish(createEntries.url),
    // 定休日
    closedDay: nullish(createEntries.closedDay),
    // 営業時間
    businessHours: nullish(createEntries.businessHours),
  }),
  forwardAsync(
    partialCheckAsync(
      [["merchantId"], ["accountEmail"]],
      (input) =>
        input.accountEmail
          ? checkUniqueEmailAction(input.merchantId, input.accountEmail)
          : true,
      uniqueEmailError,
    ),
    ["accountEmail"],
  ),
  forwardAsync(
    partialCheckAsync(
      [["merchantId"], ["terminalId"]],
      (input) =>
        input.terminalId
          ? checkUniqueTerminalIdAction(input.merchantId, input.terminalId)
          : true,
      uniqueTerminalIdError,
    ),
    ["terminalId"],
  ),
);
export type UpdateMerchantStoreModelType = InferOutput<
  typeof UpdateMerchantStoreModel
>;

/**
 * 加盟店店舗のステータスを更新するためのモデル
 */
export const ToggleMerchantStoreStatusModel = object({
  id: cuidSchema,
  merchantId: cuidSchema,
  status: enum_(ActiveStatusEnum),
});
export type ToggleMerchantStoreStatusModelType = InferOutput<
  typeof ToggleMerchantStoreStatusModel
>;

/**
 * 加盟店店舗の公開状態を更新するためのモデル
 */
export const ToggleMerchantStorePublishModel = object({
  storeId: cuidSchema,
  merchantId: cuidSchema,
});

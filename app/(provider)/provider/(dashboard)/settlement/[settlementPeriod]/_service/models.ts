import { BankAccountTypeEnum } from "@/db/enum";
import {
  enum_,
  length,
  maxLength,
  maxValue,
  minValue,
  number,
  object,
  optional,
  pipe,
  regex,
  string,
} from "valibot";

// 半角カタカナの正規表現
const isHalfWidthKana = regex(/^[\uFF61-\uFF9F]+$/);

const isHalfWidthNumber = regex(/^\d+$/);

// 振込ヘッダーレコードのバリデーションスキーマ
export const remittanceHeaderRecordSchema = object({
  // 依頼人コード
  requestCode: pipe(
    string(),
    length(10), // 10桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
  // 依頼人名
  requestName: optional(
    pipe(
      string(),
      maxLength(40), // 40桁以内であること
      isHalfWidthKana, // 半角カナであること
    ),
  ),
  // 振込指定日
  requestDate: pipe(
    string(),
    length(4), // 4桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
  // 仕向金融機関番号
  requestBankCode: optional(
    pipe(
      string(),
      length(4), // 4桁固定
      isHalfWidthNumber, // 半角数字であること
    ),
  ),
  // 仕向金融機関名
  requestBankName: optional(
    pipe(
      string(),
      maxLength(15), // 15桁以内であること
      isHalfWidthKana, // 半角カナであること
    ),
  ),
  // 仕向支店番号
  requestBranchCode: optional(
    pipe(
      string(),
      length(3), // 3桁固定
      isHalfWidthNumber, // 半角数字であること
    ),
  ),
  // 仕向支店名
  requestBranchName: optional(
    pipe(
      string(),
      maxLength(15), // 15桁以内であること
      isHalfWidthKana, // 半角カナであること
    ),
  ),
  // 預金種目
  requestDepositType: pipe(
    string(),
    enum_(BankAccountTypeEnum, "預金種目を選択してください"),
  ),
  // 口座番号
  requestAccountNumber: pipe(
    string(),
    length(7), // 7桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
});

// 請求ヘッダーレコードのバリデーションスキーマ
export const withdrawalHeaderRecordSchema = object({
  // 依頼人コード
  requestCode: pipe(
    string(),
    length(10), // 10桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
  // 依頼人名
  requestName: optional(
    pipe(
      string(),
      maxLength(40), // 40桁以内であること
      isHalfWidthKana, // 半角カナであること
    ),
  ),
  // 引落日
  withdrawalDate: pipe(
    string(),
    length(4), // 4桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
  // 取引金融機関番号
  transactionBankCode: optional(
    pipe(
      string(),
      length(4), // 4桁固定
      isHalfWidthNumber, // 半角数字であること
    ),
  ),
  // 取引金融機関名
  transactionBankName: optional(
    pipe(
      string(),
      maxLength(15), // 15桁以内であること
      isHalfWidthKana, // 半角カナであること
    ),
  ),
  // 取引支店番号
  transactionBranchCode: optional(
    pipe(
      string(),
      length(3), // 3桁固定
      isHalfWidthNumber, // 半角数字であること
    ),
  ),
  // 取引支店名
  transactionBranchName: optional(
    pipe(
      string(),
      maxLength(15), // 15桁以内であること
      isHalfWidthKana, // 半角カナであること
    ),
  ),
  // 預金種目
  depositType: pipe(
    string(),
    enum_(BankAccountTypeEnum, "預金種目を選択してください"),
  ),
  // 口座番号
  accountNumber: pipe(
    string(),
    length(7), // 7桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
});

// 振込データレコードのバリデーションスキーマ
export const remittanceDataRecordSchema = object({
  // 被仕向金融機関番号
  bankCode: pipe(
    string(),
    length(4), // 4桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
  // 被仕向金融機関名
  bankName: pipe(
    string(),
    maxLength(15), // 15桁以内であること
    isHalfWidthKana, // 半角カナであること
  ),
  // 被仕向支店番号
  branchCode: pipe(
    string(),
    length(3), // 3桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
  // 被仕向支店名
  branchName: pipe(
    string(),
    maxLength(15), // 15桁以内であること
    isHalfWidthKana, // 半角カナであること
  ),
  // 預金種目
  depositType: pipe(
    string(),
    enum_(BankAccountTypeEnum, "預金種目を選択してください"),
  ),
  // 口座番号
  accountNumber: pipe(
    string(),
    maxLength(7), // 7桁以内であること
    isHalfWidthNumber, // 半角数字であること
  ),
  // 受取人名
  recipientName: pipe(
    string(),
    maxLength(30), // 30桁以内であること
    isHalfWidthKana, // 半角カナであること
  ),
  // 振込金額
  amount: pipe(
    number(),
    minValue(1), // 1以上であること
  ),
});

// 請求データレコードのバリデーションスキーマ
export const withdrawalDataRecordSchema = object({
  // 被仕向金融機関番号
  bankCode: pipe(
    string(),
    length(4), // 4桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
  // 被仕向金融機関名
  bankName: pipe(
    string(),
    maxLength(15), // 15桁以内であること
    isHalfWidthKana, // 半角カナであること
  ),
  // 被仕向支店番号
  branchCode: pipe(
    string(),
    length(3), // 3桁固定
    isHalfWidthNumber, // 半角数字であること
  ),
  // 被仕向支店名
  branchName: pipe(
    string(),
    maxLength(15), // 15桁以内であること
    isHalfWidthKana, // 半角カナであること
  ),
  // 預金種目
  depositType: pipe(
    string(),
    enum_(BankAccountTypeEnum, "預金種目を選択してください"),
  ),
  // 口座番号
  accountNumber: pipe(
    string(),
    maxLength(7), // 7桁以内であること
    isHalfWidthNumber, // 半角数字であること
  ),
  // 預金者名
  depositorName: pipe(
    string(),
    maxLength(30), // 30桁以内であること
    isHalfWidthKana, // 半角カナであること
  ),
  // 振込金額
  amount: pipe(
    number(),
    minValue(1), // 1以上であること
    maxValue(9999999999), // 10桁以内であること
  ),
  // 新規コード
  newCode: optional(pipe(number(), minValue(1), maxValue(3))),
  // 顧客番号
  customerNumber: optional(
    pipe(
      string(),
      length(20), // 20桁固定
      isHalfWidthNumber, // 半角数字であること
    ),
  ),
  // 振込結果コード
  remittanceResultCode: optional(
    pipe(
      string(),
      length(1), // 1桁固定
      isHalfWidthNumber, // 半角数字であること
    ),
  ),
});

// トレーラーレコードのバリデーションスキーマ
export const trailerRecordSchema = object({
  // 合計件数
  totalCount: pipe(
    number(),
    minValue(1), // 1以上であること
    maxValue(999999), // 6桁以内であること
  ),
  // 合計金額
  totalAmount: pipe(
    number(),
    minValue(1), // 1以上であること
    maxValue(999999999999), // 12桁以内であること
  ),
});

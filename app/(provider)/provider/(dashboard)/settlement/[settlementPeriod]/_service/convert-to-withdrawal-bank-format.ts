import type { BankAccountType } from "@/db/enum";
import { parse } from "valibot";
import {
  trailerRecordSchema,
  withdrawalDataRecordSchema,
  withdrawalHeaderRecordSchema,
} from "./models";

type ConvertToWithdrawalBankFormatProps = {
  header: WithdrawalHeaderRecordProps;
  data: WithdrawalDataRecordProps[];
  trailer: WithdrawalTrailerRecordProps;
};

/**
 * 請求（引き落とし）データを銀行フォーマットに変換
 *
 * 改行コードはCRLF
 * @param data
 * @returns
 */
export function convertToWithdrawalBankFormat(
  props: ConvertToWithdrawalBankFormatProps,
) {
  const header = withdrawalHeaderRecord(props.header);
  const data = props.data.map((item) => withdrawalDataRecord(item));
  const trailer = withdrawalTrailerRecord(props.trailer);
  const end = endRecord();

  // 改行コード
  const crlf = "\r\n";

  return [header, ...data, trailer, end].join(crlf);
}

type WithdrawalHeaderRecordProps = {
  requestCode: string; // 依頼人コード
  requestName?: string; // 依頼人名
  withdrawalDate: string; // 引落日
  transactionBankCode?: string; // 取引金融機関番号
  transactionBankName?: string; // 取引金融機関名
  transactionBranchCode: string; // 取引支店番号
  transactionBranchName?: string; // 取引支店名
  depositType: BankAccountType; // 預金種目
  accountNumber: string; // 口座番号
};

/**
 * 口座振替ヘッダーレコード（総桁数120桁）
 * 1. データ区分: 1桁 半角数字 (ヘッダーレコード:1)
 * 2. 種別コード: 2桁 半角数字 (口振:91)
 * 3. コード区分: 1桁 半角数字 (省略可, スペース)
 * 4. 依頼人コード: 10桁 半角数字 (当金庫の指定するコード)
 * 5. 依頼人名: 40桁 半角カナ (省略可, スペース)
 * 6. 引落日: 4桁 半角数字 (月日の4桁 MMDD形式)
 * 7. 取引金融機関番号: 4桁 半角数字 (省略可, スペース)
 * 8. 取引金融機関名: 15桁 半角カナ (省略可, 左詰スペース埋め)
 * 9. 取引支店番号: 3桁 半角数字
 * 10. 取引支店名: 15桁 半角カナ (省略可, 左詰スペース埋め)
 * 11. 預金種目（委託者）: 1桁 半角数字 (普通:1, 当座:2)
 * 12. 口座番号（委託者）: 7桁 半角数字
 * 13. 空きエリア: 17桁 半角英数字 (スペース)
 */
function withdrawalHeaderRecord(props: WithdrawalHeaderRecordProps) {
  const parsed = parse(withdrawalHeaderRecordSchema, props);
  if (!parsed) {
    throw new Error("バリデーションエラー");
  }

  // データ区分（1桁）
  const dataCategory = "1";
  // 種別コード（2桁）
  const typeCode = "91";
  // コード区分（1桁、スペース）
  const codeCategory = " ";
  // 依頼人コード（10桁）
  const requestCode = parsed.requestCode;
  // 依頼人名（40桁、スペース）
  const requestName = parsed.requestName?.padEnd(40, " ") || " ".repeat(40);
  // 引落日（4桁、MMDD形式）
  const withdrawalDate = parsed.withdrawalDate;
  // 取引金融機関番号（4桁、スペース）
  const transactionBankCode =
    parsed.transactionBankCode?.padEnd(4, " ") || " ".repeat(4);
  // 取引金融機関名（15桁、左詰、スペース埋め）
  const transactionBankName =
    parsed.transactionBankName?.padEnd(15, " ") || " ".repeat(15);
  // 取引支店番号（3桁）
  const transactionBranchCode = parsed.transactionBranchCode;
  // 取引支店名（15桁、左詰、スペース埋め）
  const transactionBranchName =
    parsed.transactionBranchName?.padEnd(15, " ") || " ".repeat(15);
  // 預金種目（委託者）（1桁）
  const depositType = parsed.depositType === "CURRENT" ? "2" : "1";
  // 口座番号（委託者）（7桁）
  const accountNumber = parsed.accountNumber;
  // 空きエリア（17桁、スペース）
  const emptyArea = " ".repeat(17);

  return (
    dataCategory +
    typeCode +
    codeCategory +
    requestCode +
    requestName +
    withdrawalDate +
    transactionBankCode +
    transactionBankName +
    transactionBranchCode +
    transactionBranchName +
    depositType +
    accountNumber +
    emptyArea
  );
}

type WithdrawalDataRecordProps = {
  bankCode: string; // 被仕向金融機関番号
  bankName: string; // 被仕向金融機関名
  branchCode: string; // 被仕向支店番号
  branchName: string; // 被仕向支店名
  depositType: BankAccountType; // 預金種目
  accountNumber: string; // 口座番号
  depositorName: string; // 預金者名
  amount: number; // 振替金額
  newCode?: [1, 2, 3]; // 新規コード
  customerNumber?: string; // 顧客番号
  transferResultCode?: string; // 振替結果コード
};

/**
 * データ・レコード
 * 1. データ区分 1 半角数字 データレコード：2
 * 2. 引落金融機関番号 4 半角数字
 * 3. 引落金融機関名 15 半角カナ 左詰、スペース埋め
 * 4. 引落支店番号 3 半角数字
 * 5. 引落支店名 15 半角カナ 左詰、スペース埋め
 * 6. 空きエリア 4 半角数字 スペース
 * 7. 預金種目 1 半角数字 普通：1、当座：2、納税準備：3
 * 8. 口座番号 7 半角数字 右詰、ZERO埋め
 * 9. 預金者名 30 半角カナ
 * 10. 振替金額 10 半角数字 右詰、ZERO埋め
 * 11. 新規コード 1 半角数字 省略可（スペース）、初回：1、変更：2、他：3
 * 12. 顧客番号 20 半角数字
 * 13. 振替結果コード 1 半角数字 省略可（スペース）
 * 14. 空きエリア 8 半角英数字 スペース
 */
function withdrawalDataRecord(props: WithdrawalDataRecordProps) {
  const parsed = parse(withdrawalDataRecordSchema, props);
  if (!parsed) {
    throw new Error("バリデーションエラー");
  }

  // データ区分
  const dataCategory = "2";
  // 引落金融機関番号（4桁）
  const withdrawalBankCode = parsed.bankCode;
  // 引落金融機関名（15桁、左詰、スペース埋め）
  const withdrawalBankName = parsed.bankName.padEnd(15, " ");
  // 引落支店番号（3桁）
  const withdrawalBranchCode = parsed.branchCode;
  // 引落支店名（15桁、左詰、スペース埋め）
  const withdrawalBranchName = parsed.branchName.padEnd(15, " ");
  // 空きエリア（4桁、スペース）
  const emptyArea1 = " ".repeat(4);
  // 預金種目（1桁）
  const depositType = parsed.depositType === "CURRENT" ? "2" : "1";
  // 口座番号（7桁、右詰、ZERO埋め）
  const accountNumber = parsed.accountNumber.padStart(7, "0");
  // 預金者名（30桁、左詰、スペース埋め）
  const depositorName = parsed.depositorName.padEnd(30, " ");
  // 振替金額（10桁、右詰、ZERO埋め）
  const amount = String(parsed.amount).padStart(10, "0");
  // 新規コード（1桁、スペース）
  const newCode = parsed.newCode || " ";
  // 顧客番号（20桁）=> 省略
  const customerNumber = parsed.customerNumber || " ".repeat(20);
  // 振替結果コード（1桁、スペース）
  const remittanceResultCode = parsed.remittanceResultCode || " ";
  // 空きエリア（8桁、スペース）
  const emptyArea2 = " ".repeat(8);

  return (
    dataCategory +
    withdrawalBankCode +
    withdrawalBankName +
    withdrawalBranchCode +
    withdrawalBranchName +
    emptyArea1 +
    depositType +
    accountNumber +
    depositorName +
    amount +
    newCode +
    customerNumber +
    remittanceResultCode +
    emptyArea2
  );
}

type WithdrawalTrailerRecordProps = {
  totalCount: number; // 合計件数
  totalAmount: number; // 合計金額
};

/**
 * トレーラ・レコード
 * 1. データ区分 1 半角数字 トレーラ・レコード：8
 * 2. 合計件数 6 半角数字 データ・レコードの合計。右詰、ZERO埋め
 * 3. 合計金額 12 半角数字 データ・レコードの合計。右詰、ZERO埋め
 * 4. 振替済件数 6 半角数字 ZERO埋め
 * 5. 振替済金額 12 半角数字 ZERO埋め
 * 6. 振替不能件数 6 半角数字 ZERO埋め
 * 7. 振替不能金額 12 半角数字 ZERO埋め
 * 8. 空きエリア 65 半角英数字 スペース
 */
function withdrawalTrailerRecord(props: WithdrawalTrailerRecordProps) {
  const parsed = parse(trailerRecordSchema, props);
  if (!parsed) {
    throw new Error("バリデーションエラー");
  }
  // データ区分
  const dataCategory = "8";
  // 合計件数（6桁、右詰、ZERO埋め）
  const formattedTotalCount = String(parsed.totalCount).padStart(6, "0");
  // 合計金額（12桁、右詰、ZERO埋め）
  const formattedTotalAmount = String(parsed.totalAmount).padStart(12, "0");
  // 振替済件数（6桁、ZERO埋め）
  const formattedRemittanceredCount = " ".repeat(6);
  // 振替済金額（12桁、ZERO埋め）
  const formattedRemittanceredAmount = " ".repeat(12);
  // 振替不能件数（6桁、ZERO埋め）
  const formattedFailedCount = " ".repeat(6);
  // 振替不能金額（12桁、ZERO埋め）
  const formattedFailedAmount = " ".repeat(12);
  // 空きエリア（65桁、スペース）
  const emptyArea = " ".repeat(65);

  return (
    dataCategory +
    formattedTotalCount +
    formattedTotalAmount +
    formattedRemittanceredCount +
    formattedRemittanceredAmount +
    formattedFailedCount +
    formattedFailedAmount +
    emptyArea
  );
}

/**
 * エンド・レコード
 * 1. データ区分 1 半角数字 エンド・レコード：9
 * 2. 空きエリア 119 半角英数字 スペース
 */
function endRecord() {
  // データ区分
  const dataCategory = "9";
  // 空エリア（119桁）
  const emptyArea = " ".repeat(119);
  // データ区分 + 空エリア
  return dataCategory + emptyArea;
}

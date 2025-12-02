import type { BankAccountType } from "@/db/enum";
import { parse } from "valibot";
import {
  remittanceDataRecordSchema,
  remittanceHeaderRecordSchema,
  trailerRecordSchema,
} from "./models";

type ConvertToRemittanceBankFormatProps = {
  header: HeaderRecordProps;
  data: DataRecordProps[];
  trailer: TrailerRecordProps;
};

/**
 * 振込データを銀行フォーマットに変換
 *
 * 改行コードはCRLF
 * @param data
 * @returns
 */
export function convertToRemittanceBankFormat(
  props: ConvertToRemittanceBankFormatProps,
) {
  try {
    const header = headerRecord(props.header);
    const data = props.data.map((item) => dataRecord(item));
    const trailer = trailerRecord(props.trailer);
    const end = endRecord();

    // 改行コード
    const crlf = "\r\n";

    return [header, ...data, trailer, end].join(crlf);
  } catch {
    throw new Error(
      "振込データを銀行フォーマットに変換中にエラーが発生しました",
    );
  }
}

type HeaderRecordProps = {
  requestCode: string; // 依頼人コード
  requestName?: string; // 依頼人名
  requestDate: string; // 振込指定日
  requestBankCode?: string; // 仕向金融機関番号
  requestBankName?: string; // 仕向金融機関名
  requestBranchCode: string; // 仕向支店番号
  requestBranchName?: string; // 仕向支店名
  requestDepositType: BankAccountType; // 預金種目
  requestAccountNumber: string; // 口座番号
};

/**
 * ヘッダーレコード（総桁数120桁）
 * 1. データ区分: 1桁 半角数字 (ヘッダーレコード:1)
 * 2. 種別コード: 2桁 半角数字 (総合:21, 給与:11, 賞与:12)
 * 3. コード区分: 1桁 半角数字 (省略可, スペース)
 * 4. 依頼人コード: 10桁 半角数字 (当金庫の指定するコード)
 * 5. 依頼人名: 40桁 半角カナ (省略可, スペース)
 * 6. 振込指定日: 4桁 半角数字 (月日の4桁 MMDD形式)
 * 7. 仕向金融機関番号: 4桁 半角数字 (省略可, スペース)
 * 8. 仕向金融機関名: 15桁 半角カナ (省略可, 左詰スペース埋め)
 * 9. 仕向支店番号: 3桁 半角数字
 * 10. 仕向支店名: 15桁 半角カナ (省略可, 左詰スペース埋め)
 * 11. 預金種目（依頼人）: 1桁 半角数字 (普通:1, 当座:2)
 * 12. 口座番号（依頼人）: 7桁 半角数字
 * 13. 空きエリア: 17桁 半角英数字 (スペース)
 */
function headerRecord(props: HeaderRecordProps) {
  const parsed = parse(remittanceHeaderRecordSchema, props);
  if (!parsed) {
    throw new Error("バリデーションエラー");
  }

  // データ区分（1桁）
  const dataCategory = "1";
  // 種別コード（2桁）
  const typeCode = "21";
  // コード区分（1桁、スペース）
  const codeCategory = " ";
  // 依頼人コード（10桁）
  const requestCode = parsed.requestCode;
  // 依頼人名（40桁、スペース）
  const requestName = parsed.requestName?.padEnd(40, " ") || " ".repeat(40);
  // 振込指定日（4桁、MMDD形式）
  const requestDate = parsed.requestDate;
  // 仕向金融機関番号（4桁、スペース）
  const requestBankCode =
    parsed.requestBankCode?.padEnd(4, " ") || " ".repeat(4);
  // 仕向金融機関名（15桁、左詰、スペース埋め）
  const requestBankName =
    parsed.requestBankName?.padEnd(15, " ") || " ".repeat(15);
  // 仕向支店番号（3桁）
  const requestBranchCode = parsed.requestBranchCode;
  // 仕向支店名（15桁、左詰、スペース埋め）
  const requestBranchName =
    parsed.requestBranchName?.padEnd(15, " ") || " ".repeat(15);
  // 預金種目（依頼人）（1桁）
  const requestDepositType =
    parsed.requestDepositType === "CURRENT" ? "2" : "1";
  // 口座番号（依頼人）（7桁）
  const requestAccountNumber = parsed.requestAccountNumber;
  // 空きエリア（17桁、スペース）
  const emptyArea = " ".repeat(17);

  return (
    dataCategory +
    typeCode +
    codeCategory +
    requestCode +
    requestName +
    requestDate +
    requestBankCode +
    requestBankName +
    requestBranchCode +
    requestBranchName +
    requestDepositType +
    requestAccountNumber +
    emptyArea
  );
}

type DataRecordProps = {
  bankCode: string; // 被仕向金融機関番号
  bankName: string; // 被仕向金融機関名
  branchCode: string; // 被仕向支店番号
  branchName: string; // 被仕向支店名
  depositType: BankAccountType; // 預金種目
  accountNumber: string; // 口座番号
  recipientName: string; // 受取人名
  amount: number; // 振込金額
};

/**
 * データ・レコード
 * 1. データ区分 1 半角数字 データレコード：2
 * 2. 被仕向金融機関番号 4 半角数字
 * 3. 被仕向金融機関名 15 半角カナ 左詰、スペース埋め
 * 4. 被仕向支店番号 3 半角数字
 * 5. 被仕向支店名 15 半角カナ 左詰、スペース埋め
 * 6. 手形交換所番号 4 半角数字 省略可（スペース）
 * 7. 預金種目 1 半角数字 普通：1、当座：2、貯蓄：4
 * 8. 口座番号 7 半角数字 右詰、ZERO埋め
 * 9. 受取人名 30 半角カナ
 * 10. 振込金額 10 半角数字 右詰、ZERO埋め
 * 11. 新規コード 1 半角数字 省略可（スペース）
 * 12. 顧客コード1 10 半角数字 省略可（スペース）
 * 13. 顧客コード2 10 半角数字 省略可（スペース）
 * 14. 振込指定区分 1 半角英数字 テレ為替: 7、文書為替: 8
 * 15. 識別表示 1 半角英数字 Y またはスペース
 * 16. 空きエリア 7 半角英数字 スペース
 */
function dataRecord(props: DataRecordProps) {
  const parsed = parse(remittanceDataRecordSchema, props);
  if (!parsed) {
    throw new Error("バリデーションエラー");
  }
  // データ区分
  const dataCategory = "2";
  // 被仕向金融機関番号（4桁）
  const bankCode = parsed.bankCode;
  // 被仕向金融機関名（15桁、左詰、スペース埋め）
  const bankName = parsed.bankName.padEnd(15, " ");
  // 被仕向支店番号（3桁）
  const branchCode = parsed.branchCode;
  // 被仕向支店名（15桁、左詰、スペース埋め）
  const branchName = parsed.branchName.padEnd(15, " ");
  // 手形交換所番号（4桁、スペース埋め）
  const clearingCode = " ".repeat(4);
  // 預金種目（1桁）
  const depositType = (() => {
    switch (parsed.depositType) {
      case "ORDINARY":
        return "1";
      case "CURRENT":
        return "2";
      default:
        return "4";
    }
  })();
  // 口座番号（7桁、右詰、ZERO埋め）
  const accountNumber = parsed.accountNumber.padStart(7, "0");
  // 受取人名（30桁、左詰、スペース埋め）
  const recipientName = parsed.recipientName.padEnd(30, " ");
  // 振込金額（10桁、右詰、ZERO埋め）
  const amount = String(parsed.amount).padStart(10, "0");
  // 新規コード（1桁、スペース）
  const newCode = " ";
  // 顧客コード1（10桁、スペース）
  const customerCode1 = " ".repeat(10);
  // 顧客コード2（10桁、スペース）
  const customerCode2 = " ".repeat(10);
  // 振込指定区分（1桁）
  const remittanceType = "7";
  // 識別表示（1桁、デフォルトはスペース）
  const identification = " ";
  // 空きエリア（7桁、スペース）
  const emptyArea = " ".repeat(7);

  return (
    dataCategory +
    bankCode +
    bankName +
    branchCode +
    branchName +
    clearingCode +
    depositType +
    accountNumber +
    recipientName +
    amount +
    newCode +
    customerCode1 +
    customerCode2 +
    remittanceType +
    identification +
    emptyArea
  );
}

type TrailerRecordProps = {
  totalCount: number; // 合計件数
  totalAmount: number; // 合計金額
};

/**
 * トレーラ・レコード
 * 1. データ区分 1 半角数字 トレーラ・レコード：8
 * 2. 合計件数 6 半角数字 データ・レコードの合計。右詰、ZERO埋め
 * 3. 合計金額 12 半角数字 データ・レコードの合計。右詰、ZERO埋め
 * 4. 空きエリア 101 半角英数字 スペース
 */
function trailerRecord(props: TrailerRecordProps) {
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
  // 空きエリア（101桁）
  const emptyArea = " ".repeat(101);
  // データ区分 + 合計件数 + 合計金額 + 空きエリア
  return dataCategory + formattedTotalCount + formattedTotalAmount + emptyArea;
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

import { Tag } from "@/core/components/ui/tag";
import type { YearMonthDateSchemaType } from "@/core/lib/valibot/schemas/date";
import type { AddressSchemaType } from "@/core/lib/valibot/schemas/personal";
import type { BankAccountType, ProcessStatus } from "@/db/schema/common.enum";
import { GenderEnum } from "@/db/schema/user.enum";
import { dateFormat } from "./date/date";
import { getOptionName } from "./options/get-option-name";
import { prefectureOptions } from "./options/prefecture-options";

// オブジェクトの名前を表示する
export function nameDisplayFn(value?: { name?: string }) {
  return value?.name || "";
}

// オプションリストから名前を表示する。
export function optionDisplayFun(props: {
  value?: string;
  options: { id: string; name: string }[];
}) {
  return props.value
    ? props.options.find((each) => each.id === props.value)?.name || ""
    : "";
}

// 住所
export function addressDisplayFn(address?: AddressSchemaType) {
  return address
    ? `${address.address1} ${address.address2 ? address.address2 : ""}`
    : "";
}

export function addressWithZipDisplayFn(address?: AddressSchemaType) {
  return address
    ? `〒${address.zip} ${address.address1} ${address.address2 ? address.address2 : ""}`
    : "";
}

// 利用者の住所データを表示用テキストに
export function userAccountAddressWithZipDisplayFn(props: {
  zip: string;
  prefecture: string;
  city: string;
  address1?: string;
}) {
  const prefName = getOptionName({
    id: props.prefecture,
    options: prefectureOptions,
  });
  const zip = zipDisplayFn(props.zip);
  return `〒${zip} ${prefName}${props.city} ${props.address1 || ""}`;
}

// 生年月日
export function yearMonthDayDisplayFn(value?: YearMonthDateSchemaType) {
  return value ? `${value.year}年${value.month}月${value.day}日` : "";
}

// 日付
export function dateDisplayFn(value?: Date) {
  return value ? dateFormat(value, "yyyy年M月d日") : "";
}

// 日時
export function dateTimeDisplayFn(value?: Date) {
  return value ? dateFormat(value, "yyyy年M月d日 HH:mm") : "";
}

// 日時（時分）
export function dateTimeDisplayJpFn(value?: Date) {
  return value ? dateFormat(value, "yyyy年M月d日 HH時mm分") : "";
}

// 日時（時分秒）
export function dateTimeDisplayJpWithSecondFn(value?: Date) {
  return value ? dateFormat(value, "yyyy年M月d日 HH時mm分ss秒") : "";
}

export function dateDisplayFnWithSlash(value?: Date) {
  return value ? dateFormat(value, "yyyy/M/d") : "";
}
// 金額
export function amountDisplayFn(value?: string | number) {
  return value !== undefined && value !== null
    ? `¥ ${value.toLocaleString()}`
    : "";
}

// 円
export function yenDisplayFn(value?: string | number) {
  return value !== undefined && value !== null
    ? `${value.toLocaleString()}円`
    : "";
}

// ポイント
export function pointDisplayFn(value?: string | number) {
  return value !== undefined && value !== null
    ? `${value.toLocaleString()}pt`
    : "";
}

// 符号付きの数値と単位
export function signedValueWithUnitDisplayFn(
  value: number | null,
  unit: string,
): string {
  if (value === null) return "";
  const sign = value >= 0 ? "" : "-";
  return `${sign}${Math.abs(value).toLocaleString()}${unit}`;
}

// 修飾なしの数値
// 引数が妥当な数値でないときにゼロを返す
export function numberOrZeroDisplayFn(value?: unknown) {
  return typeof value === "number" ? value.toString() : "0";
}

// 数値を表示する
export function numberDisplayFn(value?: unknown) {
  return typeof value === "number" ? value.toLocaleString() : "";
}

// リンク
export function urlDisplayFn(value?: string) {
  if (!value || value === "") return "";
  return (
    <a className="underline" href={value}>
      {value}
    </a>
  );
}

// boolean
export function booleanDisplayFn(value?: boolean) {
  return value ? "はい" : "";
}

// 性別
export function genderDisplayFn(value?: unknown) {
  if (typeof value !== "string") return "";

  switch (value) {
    case GenderEnum.OTHER:
      return "その他";
    case GenderEnum.MAN:
      return "男性";
    case GenderEnum.WOMAN:
      return "女性";
    case GenderEnum.UNSPECIFIED:
      return "設定しない";
    default:
      // 未設定の場合には空文字を返す
      return "";
  }
}

// 未設定を明記しない。
export function genderDisplayFnNoUnspecified(value?: unknown) {
  if (typeof value !== "string") return "";
  switch (value) {
    case GenderEnum.MAN:
      return "男性";
    case GenderEnum.WOMAN:
      return "女性";
    default:
      // 未設定の場合には空文字を返す
      return "";
  }
}

// 権限の表示
export function roleDisplayFn(value?: string) {
  switch (value) {
    case "ADMIN":
      return "管理者";
    case "MEMBER":
      return "担当";
    default:
      return "";
  }
}

// 銀行口座種別の変換
export function bankAccountTypeDisplayFn(value: BankAccountType) {
  switch (value) {
    case "CURRENT":
      return "当座";
    case "ORDINARY":
      return "普通";
    default:
      return "";
  }
}

// 電話番号の表示
export function telDisplayFn(value: string | undefined | null) {
  const displayTel = value
    ? value.replace(/^(\d{2,3})(\d{4})(\d{4})$/, "$1-$2-$3")
    : "";
  return displayTel;
}

// 郵便番号の表示
export function zipDisplayFn(value: string | undefined | null) {
  return value ? value.replace(/^(\d{3})(\d{4})$/, "$1-$2") : "";
}

// 処理ステータス
export function processStatusDisplayFn(value?: ProcessStatus) {
  switch (value) {
    case "PENDING":
      return <Tag variant="secondary">未処理</Tag>;
    case "PROCESSING":
      return <Tag variant="secondary">処理中</Tag>;
    case "FAILED":
      return <Tag variant="destructive">エラー</Tag>;
    case "CANCELED":
      return <Tag variant="destructive">キャンセル</Tag>;
    case "SUCCESS":
      return <Tag variant="default">成功</Tag>;
    default:
      break;
  }
}

// カンマ区切りのテキストを１行ずつ改行して表示する
export function displayCommaText(text: string) {
  return text.split(",").map((line) => <p key={line}>{line}</p>);
}

// 年齢表示
export function ageDisplayFn(props: {
  value?: number;
  noValueText?: string;
  postFix?: string;
}) {
  return props.value !== undefined && props.value !== null
    ? `${props.value}${props.postFix}`
    : props.noValueText;
}

// チェックボックスリストの表示
export function checkboxListDisplayFn(value?: Record<string, boolean>) {
  return value
    ? Object.keys(value)
        .filter((key) => value[key])
        .join("・")
    : "未設定";
}

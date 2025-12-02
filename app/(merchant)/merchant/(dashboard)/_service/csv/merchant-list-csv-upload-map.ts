import { getOptionName } from "@/core/lib/options/get-option-name";
import { prefectureOptions } from "@/core/lib/options/prefecture-options";
import type { CsvFieldMap } from "@/core/types/csv";
import { ActiveStatusEnum, BankAccountTypeEnum } from "@/db/enum";

// 加盟店のCSVアップロード用のフィールドマップ
export const merchantListCsvUploadMap: CsvFieldMap = [
  {
    field: "id",
    label: "システムID（更新用の識別ID）",
  },
  {
    field: "customId",
    label: "*加盟店ID",
  },
  {
    field: "name",
    label: "*加盟店名",
  },
  {
    field: "representative",
    label: "*代表者名",
  },
  {
    field: "representativeKana",
    label: "*代表者名（ふりがな）",
  },
  {
    field: "tel",
    label: "*電話番号",
  },
  {
    field: "address.zip",
    label: "*郵便番号",
  },
  {
    field: "address.prefecture",
    label: "*都道府県",
    displayFn: (value) =>
      getOptionName({
        id: value as string,
        options: prefectureOptions,
      }) ?? "",
    preprocess: (value) =>
      prefectureOptions.find((option) => option.name === value)?.id,
  },
  {
    field: "address.city",
    label: "*市区町村",
  },
  {
    field: "address.address1",
    label: "*番地・建物名",
  },
  {
    field: "bankAccount.bankCode",
    label: "*銀行コード",
  },
  {
    field: "bankAccount.branchCode",
    label: "*支店コード",
  },
  {
    field: "bankAccount.accountType",
    label: "*口座種別(普通|当座)",
    valueMap: [
      { csv: "普通", value: BankAccountTypeEnum.ORDINARY },
      { csv: "当座", value: BankAccountTypeEnum.CURRENT },
    ],
  },
  {
    field: "bankAccount.accountNumber",
    label: "*口座番号",
  },
  {
    field: "bankAccount.accountName",
    label: "*口座名義",
  },
  {
    field: "terminalIds",
    label: "利用できる店舗端末ID",
  },
  {
    field: "status",
    label: "*ステータス(有効|無効)",
    valueMap: [
      { csv: "有効", value: ActiveStatusEnum.ACTIVE },
      { csv: "無効", value: ActiveStatusEnum.INACTIVE },
    ],
  },
];

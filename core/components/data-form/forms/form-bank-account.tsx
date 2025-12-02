"use client";

import type { FieldBankAccountProperty, FormMode } from "@/core/types/fields";
import { BankAccountTypeEnum } from "@/db/schema/common.enum";
import React from "react";
import { useFormContext } from "react-hook-form";
import type { ZenginCode } from "zengin-code";

import { bankAccountTypeDisplayFn } from "@/core/lib/display-fn";
import { zenkaku2Hankaku } from "@/core/lib/text/hankaku-zenkaku-coverter";
import { placeholders } from "@/core/lib/utils/placeholders";
import type { BankAccountSchemaType } from "@/core/lib/valibot/schemas/personal-bank";
import FormField from "../form-field";
import BankBranchCodeCombobox from "./combobox/bank-branch-code-combobox";
import BankCodeCombobox from "./combobox/bank-code-combobox";
import FormSelect from "./form-select";
import FormText from "./form-text";

type Props = {
  name: string; // "BankAccount"固定。未使用
  property: FieldBankAccountProperty;
  mode: FormMode;
};
/**
 * [概要]
 * 銀行口座情報入力フォーム
 *
 * [詳細]
 * - データ常は複数持てるようになっているが、現状は0番目の1件のみ利用。呼び出し時に、デフォルト値の設定が必要。
 */
export default function FormBankAccount(props: Props) {
  // 入力フォームの表示・非表示の切り替え
  const { watch } = useFormContext<{
    bankAccount: BankAccountSchemaType;
  }>();

  const [zenginCode, setZenginCode] = React.useState<ZenginCode>({});
  React.useEffect(() => {
    // zengin-codeが重いのでlazy loadする
    import("zengin-code").then((zenginCode) => {
      setZenginCode(zenginCode.default);
    });
  }, []);

  const value = watch("bankAccount");
  const bankCode = "bankAccount.bankCode";
  const branchCode = "bankAccount.branchCode";
  const accountType = "bankAccount.accountType";
  const accountNumber = "bankAccount.accountNumber";
  const accountName = "bankAccount.accountName";

  const bankCodeValue = value?.bankCode;
  const bankName = zenginCode[bankCodeValue]?.name;
  const branchCodeValue = value?.branchCode;
  const branchName = zenginCode[bankCodeValue]?.branches[branchCodeValue]?.name;

  return (
    <FormField mode={props.mode} name={props.name} property={props.property}>
      {props.mode === "display" && !value ? (
        <></>
      ) : (
        <div className="grid w-full items-center gap-4 border-l py-2 pl-4">
          {/* 銀行コード */}
          <BankCodeCombobox
            mode={props.mode}
            name={bankCode}
            property={{
              type: "text",
              required: true,
              label: "銀行コード",
              placeholder: placeholders.bankCode,
              pattern: "[0-9]{4}",
              subText: bankName,
            }}
            zenginCode={zenginCode}
          />

          {/* 支店コード */}
          <BankBranchCodeCombobox
            bankCodeName={bankCode}
            branchCodeName={branchCode}
            mode={props.mode}
            property={{
              type: "text",
              required: true,
              label: "支店コード",
              pattern: "[0-9]{3}",
              placeholder: placeholders.branchCode,
              subText: branchName,
            }}
            zenginCode={zenginCode}
          />

          {/* アカウント種別 */}
          <FormSelect
            mode={props.mode}
            name={accountType}
            property={{
              type: "select",
              required: true,
              label: "口座種別",
              placeholder: placeholders.select,
              displayFn: bankAccountTypeDisplayFn,
              options: [
                {
                  id: BankAccountTypeEnum.ORDINARY,
                  name: "普通",
                },
                {
                  id: BankAccountTypeEnum.CURRENT,
                  name: "当座",
                },
              ],
              valueType: "string",
            }}
          />

          {/* 口座番号 */}
          <FormText
            mode={props.mode}
            name={accountNumber}
            property={{
              type: "text",
              required: true,
              label: "口座番号",
              pattern: "^[0-9]+$",
              placeholder: placeholders.bankAccountNumber,
            }}
          />

          {/* 口座名義人 */}
          <FormText
            mode={props.mode}
            name={accountName}
            property={{
              type: "text",
              required: true,
              label: "口座名義",
              placeholder: placeholders.bankAccountName,
              converter: zenkaku2Hankaku,
            }}
          />
        </div>
      )}
    </FormField>
  );
}

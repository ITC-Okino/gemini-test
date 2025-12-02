"use client";

import type { FormMode, ObjectDef } from "@/core/types/fields";

import DataDisplay from "@/core/components/data-form/data-display";
import { Tag } from "@/core/components/ui/tag";
import { genderDisplayFn, telDisplayFn } from "@/core/lib/display-fn";
import { genderOptions } from "@/core/lib/options/gender-options";
import { trimLeftZero } from "@/core/lib/utils/string";
import { ActiveStatusEnum } from "@/db/schema";
import type { GetUserAccountReturnType } from "../_service/get-user-account";
import { UpdateUserAccountModel } from "../users/_service/models";

type Props = {
  mode: FormMode;
  data?: GetUserAccountReturnType;
  routeTo?: string; // 成功時のリダイレクト先。未指定ならrefresh
};

/**
 * [概要]
 * 利用者の新規・表示・更新フォーム
 */
export default function UserAccountForm(props: Props) {
  const objectDef: ObjectDef = {
    title: "ユーザー管理",
    fields: {
      id: {
        label: "ユーザーID",
        type: "text",
      },
      name: {
        label: "氏名",
        type: "text",
      },
      kana: {
        label: "ふりがな",
        type: "text",
      },
      // 電話番号
      tel: {
        label: "電話番号",
        type: "text",
        converter(value) {
          return value.replaceAll("-", "");
        },
        displayFn: telDisplayFn,
      },
      "user.email": {
        label: "メールアドレス",
        type: "email",
      },
      // 住所
      address: {
        type: "user-account-address",
        label: "住所",
      },
      // 生年月日
      dateOfBirth: {
        label: "生年月日",
        type: "ymd",
      },
      // 性別
      gender: {
        type: "radio",
        label: "性別",
        options: genderOptions,
        valueType: "string",
        displayFn: genderDisplayFn,
      },
    },
  };

  // 画面上のグループ化表示に合わせて、データ型を整形する
  const converted = props.data
    ? {
        ...props.data,
        address: {
          zip: props.data?.zip,
          prefecture: props.data?.prefecture,
          city: props.data?.city,
          address1: props.data?.address1,
        },
        // フォームの形式に合わせてデータを整形する
        dateOfBirth: {
          year: trimLeftZero(props.data.dateOfBirth?.substring(0, 4)),
          month: trimLeftZero(props.data.dateOfBirth?.substring(4, 6)),
          day: trimLeftZero(props.data.dateOfBirth?.substring(6)),
        },
      }
    : undefined;

  return (
    <div>
      {props.data?.status === ActiveStatusEnum.INACTIVE && (
        <Tag variant="secondary" className="mb-4">
          利用停止中
        </Tag>
      )}
      <DataDisplay
        action={null}
        defaultValues={converted}
        model={UpdateUserAccountModel}
        objectDef={objectDef}
        updateKeys={{
          id: props.data?.id,
        }}
        readOnly={true}
      />
    </div>
  );
}

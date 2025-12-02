"use client";

import type { GetUserAccountReturnType } from "@/app/(user)/_service/account/get-user-account";
import { userAccountCardWithBalanceCacheKey } from "@/app/(user)/_service/account/use-cached-user-account-card-with-balance";
import { siteConfig } from "@/app/_config/site-config";
import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { genderDisplayFn, telDisplayFn } from "@/core/lib/display-fn";
import { genderOptions } from "@/core/lib/options/gender-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { createUserAccountAction } from "../../../_service/account/create-user-account-action";
import {
  CreateUserAccountModel,
  UpdateUserAccountModel,
} from "../../../_service/account/models";
import { updateUserAccountAction } from "../../../_service/account/update-user-account-action";

type Props = {
  mode: FormMode;
  data?: GetUserAccountReturnType;
  defaultUserinfo?: {
    name?: string;
    kana?: string;
    tel?: string;
    dateOfBirth?: {
      year: string;
      month: string;
      day: string;
    };
    gender?: string;
    address?: {
      zip?: string;
      prefecture?: string;
      city?: string;
      address1?: string;
    };
  };
  routeTo?: string; // 成功時のリダイレクト先。未指定ならrefresh
  readOnly?: boolean;
};

/**
 * [概要]
 * 利用者の新規・表示・更新フォーム
 */
export default function UserAccountForm(props: Props) {
  const search = useSearchParams();

  // フォームの定義
  const objectDef = useMemo<ObjectDef>(
    () => ({
      title: "新規会員登録",
      fields: {
        id: {
          type: "hidden",
        },
        slug: {
          type: "hidden",
        },
        // 姓
        name: {
          label: "氏名",
          required: true,
          type: "text",
          placeholder: placeholders.name,
        },
        // 名
        kana: {
          label: "ふりがな",
          required: true,
          type: "text",
          placeholder: placeholders.nameKana,
        },
        // 住民票の住所
        address: {
          label: "住所",
          required: false,
          type: "user-account-address",
          hideClearButton: true,
        },
        // 電話番号
        tel: {
          label: "電話番号",
          type: "text",
          required: true,
          placeholder: placeholders.tel,
          subText: subtexts.phoneNumber,
          converter(value) {
            return value.replaceAll("-", "");
          },
          displayFn: telDisplayFn,
        },
        // 生年月日
        // 編集時は年月日を別々に入力する形式とする
        dateOfBirth: {
          label: "生年月日",
          type: "ymd",
          required: true,
          placeholders: {
            year: placeholders.birthdayInputYear,
            month: placeholders.birthdaySelectorMonth,
            day: placeholders.birthdaySelectorDay,
          },
        },
        // 性別
        gender: {
          type: "radio",
          label: "性別",
          required: true,
          options: genderOptions,
          valueType: "string",
          displayFn: genderDisplayFn,
        },
        // 新規登録のときは、利用規約とプライバシーポリシーの同意チェックボックスを追加する
        ...(props.mode === "create"
          ? {
              // 利用規約とプライバシーポリシーの同意
              agreeToTerms: {
                label: "", // ラベルなし
                type: "checkbox",
                required: false,
                hideLeftSpacing: true,
                checkboxLabel: (
                  <>
                    <a
                      className="text-primary-700 underline underline-offset-4"
                      href={siteConfig.provider.tos}
                      target="_blank"
                      rel="noreferrer"
                    >
                      利用規約
                    </a>
                    と
                    <a
                      className="text-primary-700 underline underline-offset-4"
                      href={siteConfig.provider.privacy}
                      target="_blank"
                      rel="noreferrer"
                    >
                      プライバシーポリシー
                    </a>
                    に同意します
                  </>
                ),
              },
            }
          : undefined),
      },
    }),
    [props.mode],
  );

  // 画面上のグループ化表示に合わせて、データ型を整形する
  return (
    <div>
      {props.mode === "create" ? (
        <DataForm
          action={createUserAccountAction}
          model={CreateUserAccountModel}
          objectDef={objectDef}
          onSuccess={{
            // アカウント作成後に遷移するページを指定 searchParamsを維持
            routeTo: `/account/personalization?${search.toString()}`,
            noToast: true,
            refreshSWRKey: userAccountCardWithBalanceCacheKey,
          }}
          defaultValues={{
            name: props.defaultUserinfo?.name || undefined,
            kana: props.defaultUserinfo?.kana || undefined,
            tel: props.defaultUserinfo?.tel || undefined,
            dateOfBirth: props.defaultUserinfo?.dateOfBirth || undefined,
            gender: props.defaultUserinfo?.gender || genderOptions[0].id,
            address: props.defaultUserinfo?.address || {
              prefecture: undefined,
            },
            agreeToTerms: false,
          }}
        />
      ) : props.data ? (
        <div>
          <DataDisplay
            action={updateUserAccountAction}
            defaultValues={props.data}
            model={UpdateUserAccountModel}
            objectDef={objectDef}
            updateKeys={{ id: props.data.id }}
            readOnly={props.readOnly}
          />
        </div>
      ) : null}
    </div>
  );
}

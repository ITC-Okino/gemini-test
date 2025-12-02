"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { useToast } from "@/core/components/ui/use-toast";
import { authClient } from "@/core/lib/auth/client";
import { defineMagicLinkQuery } from "@/core/lib/auth/plugins/magic-link-client";
import { telDisplayFn } from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { ExternalLinkIcon } from "lucide-react";
import { createMerchantStoreAction } from "../_service/create-merchant-store-action";
import type { GetMerchantStoreType } from "../_service/get-merchant-store";
import {
  CreateMerchantStoreModel,
  type CreateMerchantStoreModelType,
  UpdateMerchantStoreModel,
} from "../_service/models";
import { updateMerchantStoreAction } from "../_service/update-merchant-store-action";

type Props = {
  mode: FormMode;
  merchantId: string;
  data?: GetMerchantStoreType;
  readOnly?: boolean;
  creatorName?: string | null;
};

/**
 * [概要]
 * 加盟店店舗登録、更新フォーム
 */
export default function MerchantStoreForm(props: Props) {
  const { toast } = useToast();

  // フォームの定義
  const objectDef: ObjectDef = {
    title: "店舗設定",
    fields: {
      merchantId: {
        type: "hidden",
      },
      account: {
        label: "店舗アカウント",
        type: "display",
        kind: "h3",
        required: true,
      },
      accountEmail: {
        label: "メールアドレス",
        required: true,
        type: "email",
        subText: subtexts.loginEmail,
        placeholder: placeholders.email,
      },
      information: {
        label: "店舗情報",
        type: "display",
        kind: "h3",
      },
      name: {
        label: "店舗名",
        required: true,
        type: "text",
        placeholder: placeholders.storeName,
      },
      genre: {
        label: "ジャンル",
        required: true,
        type: "select",
        options: merchantStoreGenreOptions,
        valueType: "string",
        placeholder: placeholders.select,
        displayFn: (value) => {
          return getOptionName({
            id: value,
            options: merchantStoreGenreOptions,
          });
        },
      },
      description: {
        label: "説明",
        required: true,
        type: "textarea",
        placeholder: placeholders.description,
      },
      address: {
        type: "user-account-address",
        label: "住所",
        required: false,
        hideClearButton: true,
      },
      googleMapUrl: {
        label: "Google Map URL",
        required: true,
        type: "url",
        subText: (
          <a
            href="https://support.google.com/maps/answer/144361"
            target="_blank"
            rel="noopener noreferrer"
            className="text-black underline"
          >
            Google Mapの共有リンク取得方法
            <ExternalLinkIcon className="ml-1 inline-block h-4 w-4" />
          </a>
        ),
        placeholder: placeholders.url,
      },
      mapPosition: {
        label: "位置情報",
        type: "map-position",
        required: true,
        subText: subtexts.mapPosition,
      },
      access: {
        label: "アクセス",
        required: false,
        type: "textarea",
        placeholder: placeholders.access,
      },
      tel: {
        label: "電話番号",
        required: true,
        type: "tel",
        displayFn: telDisplayFn,
        placeholder: placeholders.tel,
      },
      email: {
        label: "問い合わせ先メールアドレス",
        required: false,
        type: "email",
        placeholder: placeholders.email,
      },
      terminalId: {
        label: "端末ID",
        required: true,
        type: "text",
        placeholder: placeholders.terminalId,
      },
      url: {
        label: "店舗URL",
        type: "url",
        required: false,
        placeholder: placeholders.url,
      },
      closedDay: {
        label: "定休日",
        type: "textarea",
        required: false,
        placeholder: placeholders.closedDay,
      },
      businessHours: {
        label: "営業時間",
        type: "textarea",
        required: false,
        placeholder: placeholders.businessHours,
      },
    },
  };

  /**
   * メンバー登録し、招待メールを送信する関数。
   */
  async function createMerchantStore(entry: {
    data: CreateMerchantStoreModelType;
  }) {
    const result = await createMerchantStoreAction(entry);

    if (result.ok) {
      // 招待メールを送信
      const invitationResult = await authClient.signIn.magicLink(
        {
          email: result.data.accountEmail,
          callbackURL: "/merchant/select", // ダッシュボードへ招待するため /store ではない
        },
        {
          query: defineMagicLinkQuery({
            type: "invitation:merchant-store",
            inviteesName: props.creatorName || "管理者",
          }),
        },
      );

      // 招待メールの送信に失敗した場合は、エラーを表示する。
      if (invitationResult.error) {
        toast({ title: "招待メールの送信に失敗しました。" });
      }
    }

    return result;
  }

  return (
    <>
      {props.mode === "create" ? (
        <DataForm
          action={createMerchantStore}
          baseUrl="./"
          defaultValues={{
            merchantId: props.merchantId,
            genre: undefined,
            address: {
              prefecture: undefined,
            },
          }}
          model={CreateMerchantStoreModel}
          objectDef={objectDef}
        />
      ) : props.data ? (
        <DataDisplay
          action={updateMerchantStoreAction}
          defaultValues={props.data}
          model={UpdateMerchantStoreModel}
          objectDef={objectDef}
          updateKeys={{
            id: props.data.id,
            merchantId: props.data.merchantId,
          }}
          readOnly={props.readOnly}
        />
      ) : null}
    </>
  );
}

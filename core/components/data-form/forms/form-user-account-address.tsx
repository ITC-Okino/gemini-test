"use client";

import type {
  FieldUserAccountAddressProperty,
  FormMode,
} from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import React from "react";
import { useFormContext } from "react-hook-form";

import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { Input } from "@/core/components/ui/input";
import { useToast } from "@/core/components/ui/use-toast";
import { zipDisplayFn } from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { prefectureOptions } from "@/core/lib/options/prefecture-options";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import { zipStrictSchema } from "@/core/lib/valibot/schemas/personal";
import { safeParse } from "valibot";
import FormField from "../form-field";
import { zipSearchAction } from "./_service/zip-search-action";
import FormSelect from "./form-select";

type Props = {
  name: string;
  property: FieldUserAccountAddressProperty;
  mode: FormMode;
};
/**
 * [概要]
 * 利用者向け住所入力フォーム
 *
 * [詳細]
 * - 郵便番号
 * - 都道府県
 * - 市区町村
 * - 住所
 *
 * [補足]
 * - 郵便番号のチェックは、運営側の店舗登録とは異なり、厳密な桁数チェックまで実施する
 * - 後に書類を送付したりするため、正しい住所の登録が必要
 */
export default function FormUserAccountAddress(props: Props) {
  const [loading, setLoading] = React.useState(false);
  const zipName = `${props.name}.zip`;
  const prefecture = `${props.name}.prefecture`;
  const city = `${props.name}.city`;
  const address1 = `${props.name}.address1`;

  const {
    watch,
    getValues,
    setValue,
    register,
    setError,
    clearErrors,
    formState: { errors },
  } = useFormContext();

  const { toast } = useToast();
  const value = watch(props.name);
  const zipError = errors && get(errors, zipName);
  const cityError = errors && get(errors, city);
  const address1Error = errors && get(errors, address1);

  // 郵便番号検索の呼び出し
  async function onSearchAddress() {
    setLoading(true);
    const zip = getValues(zipName);

    // 郵便番号を自力でバリデーションする
    const validationResult = safeParse(zipStrictSchema, zip);
    if (!validationResult.success) {
      // エラー文言を表示して、検索を実行する前に止める
      setError(zipName, { message: validationResult.issues[0].message });
      setLoading(false);
      return;
    }
    // エラー文言をクリアする
    clearErrors(zipName);

    const result = await zipSearchAction({ zipNumber: zip });
    if (result.ok === true) {
      // 都道府県はコードで保持している
      setValue(prefecture, result.data.prefCode);
      // zipSearch apiのaddress1,2,3とモデルのaddress1の番号は無関係
      setValue(city, (result.data.city ?? "") + (result.data.town ?? ""));
    } else {
      toast({
        variant: "destructive",
        title: result.cause.title,
        description: result.cause.description,
      });
    }
    setLoading(false);
  }

  // 表示用の都道府県名
  const prefectureName =
    props.mode === "display"
      ? getOptionName({
          id: value.prefecture,
          options: prefectureOptions,
        })
      : "";
  // value.zipは数字7桁の文字列なので、表示用に3桁-4桁に分割する
  const displayZip = zipDisplayFn(value?.zip);

  return (
    <FormField mode={props.mode} name={props.name} property={props.property}>
      {props.mode === "display" ? (
        value && (
          <div className="flex flex-col gap-3">
            {/* 7桁数字のzipを3桁-4桁で分割して表示する。 */}
            <span>〒{displayZip}</span>
            <span>
              {prefectureName}
              {value.city}
              {value.address1}
            </span>
          </div>
        )
      ) : (
        <div className="grid w-full items-center gap-4 border-l py-2 pl-4">
          {/* <span className="text-muted-foreground text-caption">
          </span> */}
          {/* 郵便番号 */}
          <FormField
            error={zipError?.message?.toString()}
            mode={props.mode}
            name={zipName}
            property={{
              required: true,
              label: "郵便番号",
              type: "text",
              subText: subtexts.phoneNumber,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <Input
                autoCapitalize="none"
                autoComplete="postal-code"
                id={zipName}
                placeholder={placeholders.zip}
                type="text"
                {...register(zipName, {
                  setValueAs: (v) => {
                    return v.replaceAll("-", "");
                  },
                })}
              />
              <Button
                className="min-w-fit"
                size="default"
                variant="secondary"
                onClick={(e) => {
                  e.preventDefault();
                  onSearchAddress();
                }}
              >
                <ButtonLoader loading={loading} />
                住所検索
              </Button>
            </div>
          </FormField>
          {/* 都道府県 */}
          <FormSelect
            mode={props.mode}
            name={prefecture}
            property={{
              required: true,
              label: "都道府県",
              type: "select",
              placeholder: placeholders.select,
              options: prefectureOptions,
              valueType: "string",
            }}
          />
          {/* 市区町村 */}
          <FormField
            error={cityError?.message?.toString()}
            mode={props.mode}
            name={city}
            property={{
              required: true,
              label: "市区町村",
              type: "text",
            }}
          >
            <Input
              autoCapitalize="none"
              autoComplete="address-level2"
              id={city}
              placeholder={placeholders.city}
              type="text"
              {...register(city)}
            />
          </FormField>
          {/* 番地、建物名 */}
          <FormField
            error={address1Error?.message?.toString()}
            mode={props.mode}
            name={address1}
            property={{
              required: true,
              label: "番地・建物名",
              type: "text",
            }}
          >
            <Input
              autoCapitalize="none"
              autoComplete="address-level3"
              id={address1}
              placeholder={placeholders.street}
              type="text"
              {...register(address1)}
            />
          </FormField>
        </div>
      )}
    </FormField>
  );
}

"use client";

import type { PutBlobResult } from "@vercel/blob";
import { get } from "es-toolkit/compat";
import { Image as ImageIcon, Trash2 } from "lucide-react";
import React from "react";
import { useFormContext } from "react-hook-form";

import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import type { FieldImageProperty, FormMode } from "@/core/types/fields";
import FormField from "../form-field";

type Props = {
  name: string;
  property: FieldImageProperty;
  mode: FormMode;
};

const app = (process.env.APP ?? "VALUEGIFT").toLowerCase();
/**
 * [概要]
 * 画像設定用のコンポーネント
 */
export default function FormImage({ name, property, mode }: Props) {
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();
  const [loading, setLoading] = React.useState(false);
  const { toast } = useToast();
  const value: string | undefined | null = watch(name);
  const image = value && value.length > 0 ? value : undefined;
  const readOnly = property.readOnly ?? false;
  const error = errors && get(errors, name);
  const imageUploadInputElementId = `form-image-upload-input-${name}`;

  return (
    <FormField
      error={error?.message?.toString()}
      mode={mode}
      name={name}
      property={property}
    >
      <div className="grid-col grid gap-3">
        {/* 詳細説明 */}
        {property.description && (
          <span className="text-color-muted-foreground text-small">
            {property.description}
          </span>
        )}
        {/* 画像が設定されていれば画像を表示する */}
        <div className="grid-col grid gap-3">
          {image && (
            <img
              alt="uploaded"
              src={image}
              style={{
                width: "100%",
              }}
            />
          )}
          {/* 画像が設定されていて、readOnlyでなく、requiredでもない場合は削除ボタンを表示する */}
          {image && !readOnly && !property.required && (
            <Button
              className="w-fit"
              size="sm"
              variant="destructive"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setValue(name, null);
                // 新規登録ではない場合は即時で処理を呼び出す。
                if (mode !== "create") {
                  try {
                    property.onDelete();
                    toast({
                      title: `${property.label}を更新しました`,
                      description: "更新が完了しました",
                    });
                  } catch {
                    toast({
                      title: "画像の削除に失敗しました。",
                      description: "画像の削除に失敗しました。",
                    });
                  }
                }
              }}
            >
              <Trash2 className="mr-2 size-5" />
              画像を削除
            </Button>
          )}
        </div>
        {/* 画像が未設定、またはreadOnlyでない、またはrequiredの場合は画像選択ボタンを表示する */}
        {(!image || property.required) && !readOnly && (
          <div className="grid-col grid gap-3">
            <Button
              className="w-fit"
              disabled={loading}
              size="sm"
              variant={"outline"}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const inputEle = document.getElementById(
                  imageUploadInputElementId,
                );
                if (inputEle) {
                  inputEle.click();
                }
              }}
            >
              {loading ? (
                <ButtonLoader loading={loading} />
              ) : (
                <ImageIcon className="mr-2 size-5" />
              )}
              画像ファイルを選択
            </Button>
            <input
              accept=".jpg,.jpeg,.png"
              className="hidden"
              id={imageUploadInputElementId}
              type="file"
              onChange={async (event) => {
                if (!event.target.files) {
                  return;
                }
                setLoading(true);
                const file = event.target.files[0];

                // ファイル種別のチェック、画像ファイルのみ受け入れ
                const acceptedMimeTypes = ["image/"];
                const mimeType = file.type;
                if (
                  !acceptedMimeTypes.find((mime) => mimeType?.startsWith(mime))
                ) {
                  toast({
                    title: "画像のアップロードに失敗しました。",
                    description:
                      "画像のアップロードに失敗しました。画像ファイルをアップロードしてください。",
                  });
                  setLoading(false);
                  return;
                }

                const search = new URLSearchParams();
                search.append(
                  "filename",
                  `${app}/${property.uploadPath}/${file.name}`,
                );

                const response = await fetch(
                  `/api/v1/blob-upload?${search.toString()}`,
                  {
                    method: "POST",
                    body: file,
                  },
                );
                if (response.ok) {
                  const newBlob = (await response.json()) as PutBlobResult;
                  setValue(name, newBlob.url);
                  // 表示・編集モードなら即時にフォームを送信する
                  // 新規登録ではない場合は即時で処理を呼び出す。
                  if (mode !== "create") {
                    property.onEdit(newBlob.url);
                  }
                } else {
                  toast({
                    title: "画像のアップロードに失敗しました。",
                    description:
                      "画像のアップロードに失敗しました。4MB以下の画像を選択してください。",
                  });
                }
                setLoading(false);
              }}
            />
          </div>
        )}
      </div>
    </FormField>
  );
}

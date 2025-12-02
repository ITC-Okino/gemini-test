"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { getShortIdWithDate } from "@/core/lib/utils/id";
import { placeholders } from "@/core/lib/utils/placeholders";
import { subtexts } from "@/core/lib/utils/subtexts";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { useMemo } from "react";
import createContentsLocalCategoryAction from "../_service/create-contents-local-category-action";
import type { GetContentsLocalCategoryType } from "../_service/get-contents-local-category";
import {
  CreateContentsLocalCategoryModel,
  UpdateContentsLocalCategoryModel,
} from "../_service/models";
import updateContentsLocalCategoryAction from "../_service/update-contents-local-category-action";

type Props = {
  mode: FormMode;
  data?: GetContentsLocalCategoryType;
};

/**
 * [概要]
 * 地域情報カテゴリの登録・更新フォーム
 */
export default function ContentsLocalCategoryForm({ mode, data }: Props) {
  const { toast } = useToast();

  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "地域情報カテゴリ",
      fields: {
        name: {
          label: "カテゴリ名",
          required: true,
          type: "text",
          placeholder: placeholders.localCategoryName,
          subText: subtexts.descriptionLength,
        },
        slug: {
          label: "スラッグ",
          required: true,
          type: "text",
          placeholder: placeholders.localCategorySlug,
          subText: (
            <>
              お知らせページのパスとして表示されます。
              <br />
              英数小文字とハイフンのみ利用できます。3-32文字で設定してください。
            </>
          ),
        },
        image: {
          label: "カテゴリ画像",
          required: true,
          type: "image",
          uploadPath: "/contents-local-categories",
          onEdit: async (url: string) => {
            if (!data?.id) return;
            const result = await updateContentsLocalCategoryAction({
              data: {
                id: data.id,
                image: url,
              },
            });
            if (!result.ok) {
              toast({
                title: "画像の更新に失敗しました。",
                description: errorMessages.SERVER_RESPONSE_ERROR,
              });
            }
          },
          onDelete: () => {},
        },
        description: {
          label: "説明文",
          required: false,
          type: "textarea",
          placeholder: placeholders.localCategoryDescription,
        },
      },
    }),
    [data?.id, toast],
  );

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          baseUrl="./"
          action={createContentsLocalCategoryAction}
          model={CreateContentsLocalCategoryModel}
          objectDef={objectDef}
          defaultValues={{
            slug: getShortIdWithDate(),
            image: undefined,
          }}
        />
      ) : data ? (
        <DataDisplay
          action={updateContentsLocalCategoryAction}
          model={UpdateContentsLocalCategoryModel}
          objectDef={objectDef}
          defaultValues={data}
          updateKeys={{
            id: data.id,
          }}
        />
      ) : null}
    </div>
  );
}

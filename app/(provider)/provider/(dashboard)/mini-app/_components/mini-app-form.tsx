"use client";

import DataDisplay from "@/core/components/data-form/data-display";
import DataForm from "@/core/components/data-form/data-form";
import { Button } from "@/core/components/ui/button";
import { Tag } from "@/core/components/ui/tag";
import { authClient } from "@/core/lib/auth/client";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import type { FormMode, ObjectDef } from "@/core/types/fields";
import { Eye, EyeOff } from "lucide-react";
import { useMemo, useState } from "react";
import { getMiniAppIdByClientIdAction } from "../[miniAppId]/_service/get-mini-app-id-by-client-id-action";
import type { GetMiniAppReturnType } from "../_service/get-mini-app";
import { CreateMiniAppModel, UpdateMiniAppModel } from "../_service/models";
import { updateMiniAppAction } from "../_service/update-mini-app-action";

type Props = {
  mode: FormMode;
  data?: GetMiniAppReturnType;
  readonly?: boolean;
};

/**
 * [概要]
 * ミニアプリ登録・更新フォーム。
 */
export default function MiniAppForm({ mode, data, readonly = false }: Props) {
  const [showSecret, setShowSecret] = useState(false);

  // フォームの定義
  const objectDef: ObjectDef = useMemo(
    () => ({
      title: "ミニアプリ",
      fields: {
        id: {
          type: "hidden",
        },
        // ミニアプリ名
        name: {
          label: "ミニアプリ名",
          required: true,
          type: "text",
          placeholder: "例：マイショップアプリ",
        },
        // リダイレクトURL
        redirectURLs: {
          label: "リダイレクトURL",
          required: true,
          type: "textarea",
          placeholder:
            "https://example.com/callback\nhttps://sub.example.com/callback",
          description:
            "1行に1つのURLを入力してください。複数のURLを登録する場合は改行で区切ります。",
        },
        // クライアントID（表示のみ）
        ...(mode === "display"
          ? {
              clientId: {
                label: "クライアントID",
                type: "text",
                readOnly: true,
              },
              clientSecret: {
                label: "クライアントシークレット",
                type: "text",
                readOnly: true,
                displayFn: (value: string) => (
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-sm">
                      {showSecret ? value : "••••••••••••••••"}
                    </code>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowSecret(!showSecret);
                      }}
                    >
                      {showSecret ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </Button>
                  </div>
                ),
              },
            }
          : {}),
      },
    }),
    [mode, showSecret],
  );

  // カスタムアクション（Better-Auth の OIDC クライアント登録を使用）
  const customAction = async (props: {
    data: { name: string; redirectURLs: string };
  }): Promise<
    | { ok: true; data?: { id: string } }
    | { ok: false; cause: ErrorResponseBody }
  > => {
    try {
      const { name, redirectURLs } = props.data;

      // リダイレクトURLを配列に変換
      const redirectUris = redirectURLs
        .split("\n")
        .map((uri: string) => uri.trim())
        .filter((uri: string) => uri.length > 0);

      if (redirectUris.length === 0) {
        return {
          ok: false as const,
          cause: {
            title: "リダイレクトURLを入力してください",
            description: "少なくとも1つのリダイレクトURLが必要です。",
          },
        };
      }

      // Better-Auth の OIDC クライアント登録
      const result = await authClient.oauth2.register({
        client_name: name,
        redirect_uris: redirectUris,
      });

      if (!result.data) {
        throw new Error("クライアント登録に失敗しました");
      }

      // client_id から ミニアプリの id を取得
      const idResult = await getMiniAppIdByClientIdAction({
        clientId: result.data.client_id,
      });

      if (!idResult.ok) {
        return idResult;
      }

      return {
        ok: true as const,
        data: idResult.data,
      };
    } catch (error) {
      console.error("ミニアプリ登録エラー:", error);
      return {
        ok: false as const,
        cause: {
          title: "ミニアプリの登録に失敗しました",
          description:
            error instanceof Error
              ? error.message
              : "予期しないエラーが発生しました。",
        },
      };
    }
  };

  return (
    <div>
      {mode === "create" ? (
        <DataForm
          action={customAction}
          baseUrl="./"
          model={CreateMiniAppModel}
          objectDef={objectDef}
        />
      ) : data ? (
        <div>
          {data.disabled && (
            <Tag variant="secondary" className="mb-4">
              無効
            </Tag>
          )}
          <DataDisplay
            action={updateMiniAppAction}
            defaultValues={{
              ...data,
            }}
            model={UpdateMiniAppModel}
            objectDef={objectDef}
            updateKeys={{
              id: data.id,
            }}
            readOnly={readonly}
          />
        </div>
      ) : null}
    </div>
  );
}

"use client";

import type { ObjectDef } from "@/core/types/fields";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import { FormProvider, useForm } from "react-hook-form";

import { Button } from "@/core/components/ui/button";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { useMobileFirst } from "@/core/lib/hooks/use-mobile-first";
import { cn } from "@/core/lib/utils";
import type {
  ValibotAsyncSchema,
  ValibotSchema,
} from "@/core/lib/valibot/type";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { mutate } from "swr";
import type { InferOutput } from "valibot";
import ErrorAlert from "../error-alert";
import { useToast } from "../ui/use-toast";
import FormCreate from "./form-create";
import FormTypeRenderer from "./form-type-renderer";

type Props = {
  objectDef: ObjectDef;
  model: ValibotSchema | ValibotAsyncSchema;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  action: (props: { data: any }) => Promise<
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    | { ok: true; data?: any }
    | {
        ok: false;
        cause: ErrorResponseBody;
      }
  >;
  baseUrl?: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  defaultValues?: { [x: string]: any };
  onSuccess?: {
    noToast?: boolean; // 成功時のトーストを表示しない
    toastTitle?: string; // 成功時のトーストタイトル。未指定なら共通のもの
    toastMessage?: string; // 成功時の詳細メッセージ。未指定なら共通メッセージ
    routeTo?: string; // 成功時のリダイレクト先。未指定なら共通リダイレクト先
    refreshSWRKey?: string; // 成功時のSWRキー。未指定ならキャッシュをクリアしない
  };
};
/**
 * [概要]
 * 表示・登録・更新フォーム
 */
export default function DataForm(props: Props) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  const [errorAlert, setErrorAlert] = React.useState<ErrorResponseBody>();
  const { toast } = useToast();
  const isMobileFirst = useMobileFirst();
  // Create inline loading UI
  const isMutating = isFetching || isPending;

  const methods = useForm({
    defaultValues: props.defaultValues,
    resolver: valibotResolver(props.model),
  });

  async function onSubmit(data: InferOutput<typeof props.model>) {
    console.debug("on submit: ", { data });
    setErrorAlert(undefined);
    setIsFetching(true);

    const res = await props.action({
      data,
    });
    setIsFetching(false);
    if (res.ok) {
      const data = res.data;

      // reset();

      // SWRキーが設定されている場合にはキャッシュをクリアする
      if (props.onSuccess?.refreshSWRKey) {
        mutate(props.onSuccess.refreshSWRKey, undefined, { revalidate: false });
      }

      // ルートの更新を行う
      startTransition(() => {
        // Refresh the current route and fetch new data from the server without
        // losing client-side browser or React state.
        if (props.onSuccess?.routeTo) {
          router.replace(props.onSuccess.routeTo);
        } else if (props.baseUrl) {
          //@ts-ignore
          router.replace(`${props.baseUrl}/${data.id}`);
        }
        router.refresh();
      });

      if (props.onSuccess?.noToast) {
        // noToastが設定されている場合にはトーストを表示しない
      } else {
        toast({
          title: props.onSuccess?.toastTitle
            ? props.onSuccess?.toastTitle
            : `${props.objectDef.title}を登録しました`,
          description: props.onSuccess?.toastMessage
            ? props.onSuccess.toastMessage
            : data?.name
              ? `${data.name}を登録しました。`
              : "登録が完了しました",
        });
      }
    } else {
      const cause = res.cause;
      // 送信に失敗したらエラーメッセージを表示する
      if (cause?.title) {
        setErrorAlert(cause);
      } else {
        setErrorAlert({
          title: "送信エラー",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        });
      }
    }
  }

  // エラー表示;
  if (
    methods.formState.errors &&
    Object.keys(methods.formState.errors).length > 0
  ) {
    console.debug("values: ", methods.getValues());
    console.debug("errors: ", methods.formState.errors);
  }

  const fieldKeys = Object.keys(props.objectDef.fields);

  return (
    <>
      {errorAlert && (
        <div className="">
          <ErrorAlert
            description={errorAlert.description}
            title={errorAlert.title}
          />
        </div>
      )}
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div
            className={cn(
              "grid gap-5 p-1",
              isMobileFirst ? "w-full" : "max-w-md",
            )}
          >
            <div className={cn("grid gap-7")}>
              {fieldKeys.map((name) => {
                const property = props.objectDef.fields[name];
                return (
                  <FormCreate key={name} name={name} property={property}>
                    <FormTypeRenderer
                      key={name}
                      mode="create"
                      name={name}
                      property={property}
                    />
                  </FormCreate>
                );
              })}
            </div>
            {/* モバイル用 */}
            <Button
              className="w-full sm:hidden"
              disabled={isMutating}
              size="lg"
            >
              {isMutating && <Loader2 className="mr-2 size-4 animate-spin" />}
              登録
            </Button>
            {/* デスクトップ用 */}
            <div className="hidden justify-end sm:flex">
              <Button className="w-fit" disabled={isMutating}>
                {isMutating && <Loader2 className="mr-2 size-4 animate-spin" />}
                登録
              </Button>
            </div>
          </div>
        </form>
      </FormProvider>
    </>
  );
}

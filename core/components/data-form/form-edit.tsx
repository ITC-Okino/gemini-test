"use client";

import { Edit2, Loader2, Plus, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import { FormProvider, useForm } from "react-hook-form";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/core/components/ui/alert-dialog";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import type {
  ValibotAsyncSchema,
  ValibotSchema,
} from "@/core/lib/valibot/type";
import type { FieldProperty, FormMode } from "@/core/types/fields";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { mutate } from "swr";
import type { InferOutput } from "valibot";
import ErrorAlert from "../error-alert";
import { Button } from "../ui/button";
import { useToast } from "../ui/use-toast";

type Props = {
  name: string;
  property: FieldProperty;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  defaultValues: { [x: string]: any };
  model: ValibotSchema | ValibotAsyncSchema;
  action: // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    | ((props: { data: any }) => Promise<
        // biome-ignore lint/suspicious/noExplicitAny: <explanation>
        | { ok: true; data?: any }
        | {
            ok: false;
            cause: ErrorResponseBody;
          }
      >)
    | null;
  baseUrl?: string;
  children: (mode: FormMode) => React.ReactNode;
  readOnly?: boolean; // trueの場合、編集不可
  hideSaveButton?: boolean; // 保存ボタンを表示しない
  hideClearButton?: boolean; // クリアボタンを表示しない
  onSuccess?: {
    refreshSWRKey?: string; // 成功時のSWRキー。未指定ならキャッシュをクリアしない
  };
};
/**
 * [概要]
 * フォームを編集モードに変更するWrapper
 *
 */
export default function FormEdit(props: Props) {
  // 編集モードの切り替え
  const [mode, setMode] = React.useState<FormMode>("display");

  const noEdit =
    props.property.type === "display" ||
    props.property.type === "hidden" ||
    props.property.readOnly;

  // submit
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  const [errorAlert, setErrorAlert] = React.useState<ErrorResponseBody>();
  const { toast } = useToast();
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

    const res = props.action
      ? await props.action({
          data,
        })
      : { ok: true, data: undefined, cause: undefined };

    setIsFetching(false);
    if (res?.ok) {
      const data = res.data;

      setMode("display");
      // reset();

      // SWRキーが設定されている場合にはキャッシュをクリアする
      if (props.onSuccess?.refreshSWRKey) {
        mutate(props.onSuccess.refreshSWRKey, undefined, { revalidate: false });
      }

      // 更新後処理が指定されていればその処理を行う。
      if (props.property.onSaveSuccess) {
        props.property.onSaveSuccess(data);
      } else {
        // 更新後処理が指定されいていない場合は標準的な処理を行う。
        startTransition(() => {
          // Refresh the current route and fetch new data from the server without
          // losing client-side browser or React state.
          if (props.baseUrl) {
            //@ts-ignore
            router.replace(`${props.baseUrl}/${data.id}`);
          }
          router.refresh();
        });

        toast({
          title: props.property.toast
            ? props.property.toast.title
            : `${props.property.label}を更新しました`,
          description: props.property.toast?.description
            ? props.property.toast.description
            : data.name
              ? `${data.name}を更新しました。`
              : "更新が完了しました",
        });
      }
    } else {
      // 送信に失敗したらエラーメッセージを表示する
      const cause = res?.cause;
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

  // エラー表示
  if (Object.keys(methods.formState.errors).length > 0) {
    const current = methods.getValues();
    console.debug("current: ", current);
    console.debug("errors: ", methods.formState.errors);
  }

  const value = methods.getValues(props.name);
  // 値が設定されてるか、配列のサイズが0より大きい
  const hasValue = Array.isArray(value) ? value.length > 0 : Boolean(value);
  // required === 'showAlways'の場合もクリアボタンを表示する
  const showClearButton =
    !props.hideClearButton && hasValue && props.property.required !== true;

  return (
    <>
      {errorAlert && (
        <ErrorAlert
          description={errorAlert.description}
          title={errorAlert.title}
        />
      )}

      <FormProvider {...methods}>
        {noEdit || props.readOnly ? (
          // 編集なしの場合はそのまま返す
          <>{props.children("display")}</>
        ) : (
          <form onSubmit={methods.handleSubmit(onSubmit)}>
            {mode === "display" ? (
              <div
                className="flex justify-between align-top"
                data-testid={`${props.name}-form`}
              >
                {/* 表示モード */}
                {props.children(mode)}
                {/* 編集または追加ボタン。まだ値が設定されていなければ追加ボタン、設定されていれば編集ボタン */}
                {/* 編集ボタン表示しない設定の場合は、編集ボタンを表示しない */}
                {!props.property.hideEditButton && (
                  <div>
                    <Button
                      data-testid={`${props.name}-edit-button`}
                      disabled={isMutating}
                      size="icon"
                      variant="secondary"
                      onClick={(e) => {
                        e.preventDefault();
                        setMode("edit");
                      }}
                    >
                      {hasValue ? (
                        <Edit2 className="size-5" />
                      ) : (
                        <Plus className="size-5" />
                      )}
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              // 編集モード
              <div
                className="flex flex-col gap-2"
                data-testid={`${props.name}-form`}
              >
                {props.children(mode)}
                <div className="flex justify-end gap-2">
                  {/* inputのenterが一番近いボタンクリックを呼ぶため、キャンセルではなくsubmitされるように隠しボタンをおく。 */}
                  <button className="hidden" type="submit" />
                  {/* 値がすでにセットされていて、必須でなければクリアボタンを表示する。 */}
                  {showClearButton && (
                    <FormClearButton
                      isMutating={isMutating}
                      name={props.name}
                      onClear={() => {
                        // nullをセットして送信する。
                        // 先にdisplayモードにしないと表示が崩れる
                        setMode("display");
                        methods.setValue(props.name, null);
                        methods.handleSubmit(onSubmit)();
                      }}
                    />
                  )}
                  <Button
                    data-testid={`${props.name}-edit-cancel-button`}
                    disabled={isMutating}
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.preventDefault();
                      methods.reset(props.defaultValues);
                      setMode("display");
                      setErrorAlert(undefined);
                      // キャンセルコールバックがあれば呼び出す
                      props.property.onCancel?.();
                    }}
                  >
                    キャンセル
                  </Button>
                  {!props.hideSaveButton ? (
                    <Button
                      data-testid={`${props.name}-save-button`}
                      disabled={isMutating}
                      size="sm"
                      type="submit"
                    >
                      {isMutating && (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      )}
                      保存
                    </Button>
                  ) : null}
                </div>
              </div>
            )}
          </form>
        )}
      </FormProvider>
    </>
  );
}

/**
 * フォームクリアボタン
 */
function FormClearButton(props: {
  name: string;
  isMutating: boolean;
  onClear: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          data-testid={`${props.name}-clear-button`}
          disabled={props.isMutating}
          size="sm"
          variant="ghost"
        >
          <XCircle className="mr-1 size-4" />
          クリアして保存
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>内容をクリアしてよろしいですか</AlertDialogTitle>
          <AlertDialogDescription>
            クリアして保存すると、入力された情報が削除された状態で保存されます。よろしいですか。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>キャンセル</AlertDialogCancel>
          <AlertDialogAction
            disabled={props.isMutating}
            onClick={(e) => {
              e.preventDefault();
              props.onClear();
            }}
          >
            {props.isMutating && (
              <Loader2 className="mr-2 size-4 animate-spin" />
            )}
            削除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

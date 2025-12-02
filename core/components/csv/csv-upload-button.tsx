"use client";

import { Loader2, Plus, Upload } from "lucide-react";
import type Papa from "papaparse";
import React from "react";

import { Button } from "@/core/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/core/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/core/components/ui/table";
import type { ErrorResponseBody } from "@/core/lib/exceptions/api-error-response";
import { useCsvUpload } from "@/core/lib/hooks/use-csv-upload";
import type { ValibotSchema } from "@/core/lib/valibot/type";
import type {
  CsvCustomValidator,
  CsvFieldMap,
  CsvValidationError,
} from "@/core/types/csv";
import ErrorAlert from "../error-alert";

type Props = {
  title: string;
  models: {
    create: ValibotSchema;
    update?: ValibotSchema;
  };
  fieldMap: CsvFieldMap; // モデルのフィールドとCSVの表示用フィールドとのマッピング
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  action: (props: { data: any; updateKeys?: any }) => Promise<
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    | { ok: true; data?: any }
    | {
        ok: false;
        cause: ErrorResponseBody;
      }
  >;
  // 更新のキーとなる値
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  updateKeys?: any;
  isPending?: boolean; // CSVアップロードボタンのローディング
  onUploadSuccess?: () => void; // アップロード正常終了時の処理
  validator?: CsvCustomValidator;
};
const inputFileSelectorId = "input-file-selector";
/**
 * [概要]
 * CSVアップロードボタン
 *
 * [詳細]
 * - モデルとファイルを渡す。
 * - 行単位のcustom validataorを渡す
 * - CSVをモデルとcustom validator使って検証する。
 * - ファイルサイズバリデーション。4MBまで。
 * - 検証結果を表示する。
 * - 保存ボタンでエンドポイントに送信する。
 * - エンドポイントのレスポンスを表示する。
 * - アップロード結果でエラーがあればエラー内容を表示する
 * - アップロード結果がOKなら、アップロード結果を一覧表示する。
 *
 */
export default function CsvUploadButton(props: Props) {
  const [open, setOpen] = React.useState(false);

  const {
    parsed,
    parsedErrors,
    validationErrors,
    csvUploadResult,
    isLoading,
    onSelectFile,
    onSubmit,
  } = useCsvUpload({
    inputFileSelectorId,
    models: props.models,
    action: props.action,
    updateKeys: props.updateKeys,
    validator: props.validator,
    fieldMap: props.fieldMap,
    onUploadSuccess: () => {
      setOpen(false);
      props.onUploadSuccess?.();
    },
  });
  const preCheckError = parsedErrors || validationErrors;

  const serverError = csvUploadResult && !csvUploadResult.success;

  const noError =
    !parsedErrors &&
    !validationErrors &&
    parsed &&
    (!csvUploadResult || csvUploadResult.success);

  return (
    <div className="size-full">
      <Sheet
        open={open}
        onOpenChange={(open) => {
          if (open) {
            onSelectFile(() => setOpen(true));
          } else {
            setOpen(false);
          }
        }}
      >
        <SheetTrigger asChild>
          <Button
            className="w-full justify-start"
            disabled={props.isPending}
            size="sm"
            variant="ghost"
          >
            {props.isPending ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <Upload className="mr-2 size-4" />
            )}
            アップロード
          </Button>
        </SheetTrigger>
        <SheetContent
          className="flex w-full max-w-full flex-col sm:w-5/6 sm:max-w-5/6"
          side={"right"}
        >
          <SheetHeader>
            <SheetTitle>{props.title}</SheetTitle>
            {preCheckError ? (
              <SheetDescription className="text-destructive">
                CSVにエラーがありました。エラー箇所を確認して、再度アップロードしてください。
              </SheetDescription>
            ) : (
              <SheetDescription>
                CSVファイルの読み込みが成功しました。結果を確認して、問題なければ登録ボタンを押してください。データに重複がある場合は登録がエラーになる場合があります。
              </SheetDescription>
            )}
            {/* エラーがなければ、保存ボタンを表示 */}
            {noError && (
              <div className="flex justify-end">
                <Button
                  disabled={isLoading}
                  size="sm"
                  type="submit"
                  onClick={(e) => {
                    e.preventDefault();
                    onSubmit();
                  }}
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 size-4" />
                  )}
                  登録
                </Button>
              </div>
            )}
          </SheetHeader>
          {serverError && (
            <ErrorAlert
              description={csvUploadResult.description}
              index={csvUploadResult.index}
              title={csvUploadResult.title ?? "データの登録に失敗しました"}
            />
          )}
          {/* エラー一覧、もしくはコンテンツ */}
          {/* エラーがあればエラー内容を表示する。 */}
          {parsedErrors && <ParsedErrorDisplay parsedErrors={parsedErrors} />}
          {/* バリデーションエラーがあればエラー内容を表示する */}
          {validationErrors && (
            <ValidationErrorDisplay validationErrors={validationErrors} />
          )}
          {/* JSON変換データがあれば変換データを表示する */}
          {noError && ParsedDataDisplay({ parsed, fieldMap: props.fieldMap })}
          <SheetFooter />
        </SheetContent>
      </Sheet>
      <input id={inputFileSelectorId} style={{ display: "none" }} type="file" />
    </div>
  );
}

/**
 * アップロードデータの表示
 * @param param0
 */
function ParsedDataDisplay({
  parsed,
  fieldMap,
}: {
  parsed: Record<string, string | number | boolean>[];
  fieldMap: CsvFieldMap;
}) {
  if (!parsed || parsed.length === 0) {
    return null;
  }
  const fields = Object.keys(parsed[0]);
  //
  return (
    <div className="w-full overflow-y-auto overflow-x-hidden rounded-md border p-2">
      <Table>
        <TableCaption>一括登録データ</TableCaption>
        <TableHeader>
          <TableRow>
            {fields.map((field, index) => (
              <TableHead className="w-[150px] min-w-[150px]" key={index}>
                {fieldMap.find((each) => each.field === field)?.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {parsed.map((each, index) => (
            <TableRow key={index}>
              {fields.map((field, index) => (
                <TableCell key={index}>{each[field]}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/**
 * Papaparseの解析結果のエラーを表示する。
 */
function ParsedErrorDisplay({
  parsedErrors,
}: {
  parsedErrors: Papa.ParseError[];
}) {
  return parsedErrors.length > 0 ? (
    <div className="w-full overflow-y-auto overflow-x-hidden rounded-md border p-2">
      <Table>
        <TableCaption>CSVフォーマットエラー</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">行</TableHead>
            <TableHead>コード</TableHead>
            <TableHead>エラー理由</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {parsedErrors.map((each, index) => (
            <TableRow key={index}>
              <TableCell>{each.row}</TableCell>
              <TableCell>{each.code}</TableCell>
              <TableCell>{each.message}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ) : null;
}

/**
 * バリデーションエラーを表示する。
 */
function ValidationErrorDisplay({
  validationErrors,
}: {
  validationErrors: CsvValidationError[];
}) {
  return validationErrors.length > 0 ? (
    <div className="w-full overflow-y-auto overflow-x-hidden rounded-md border p-2">
      <Table>
        <TableCaption>CSV項目チェックエラー</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">行</TableHead>
            <TableHead>項目名</TableHead>
            <TableHead>入力値</TableHead>
            <TableHead>エラー理由</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {validationErrors.map((each, index) => (
            <TableRow key={index}>
              <TableCell>{each.row}</TableCell>
              <TableCell>{each.field}</TableCell>
              <TableCell>{each.originalValue}</TableCell>
              <TableCell>{each.message}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ) : null;
}

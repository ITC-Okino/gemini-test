"use client";

import { Button } from "@/core/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/core/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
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
import { Tag } from "@/core/components/ui/tag";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { useCsvDownload } from "@/core/lib/hooks/use-csv-download";
import { chunkArray } from "@/core/lib/utils/array";
import {
  type OPGiftCardStockUploadOperation,
  OPGiftCardStockUploadOperationEnum,
} from "@/db/schema/point.enum";
import {
  ChevronDown,
  DownloadIcon,
  FileInputIcon,
  FileXIcon,
  Loader2,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import Papa from "papaparse";
import React from "react";
import { safeParse } from "valibot";
import { bulkUploadOPGiftCardStockAction } from "../_service/bulk-upload/bulk-upload-op-gift-card-stock-action";
import { bulkUploadChunkSize } from "../_service/bulk-upload/config";
import {
  OPGiftCardBulkUploadModel,
  type OPGiftCardBulkUploadModelType,
} from "../_service/bulk-upload/models";
import {
  type ChunkProcessStatus,
  startBulkUploadAction,
} from "../_service/bulk-upload/start-bulk-upload-action";
import { sampleOPGiftCardCsvMap } from "../_service/csv/sample-op-gift-card-csv-map";

const imageUploadInputElementId =
  "op-gift-card-stock-page-actions-image-upload-input";

/**
 * [概要]
 * OPギフトコードのCSV操作コンポーネント
 *
 * [詳細]
 * - CSV一括登録
 * - CSV一括削除
 * - サンプルCSVダウンロード
 * - アップロード処理状況の表示・管理
 */
export default function OPGiftCardStockCsvActions() {
  const params = useParams();
  const pointRewardId = params.pointRewardId as string;
  // ドロップダウンメニューの開閉状態
  const [open, setOpen] = React.useState(false);
  // シートの開閉状態（事前確認シート、処理中、クローズ）
  const [openSheet, setOpenSheet] = React.useState<
    "check" | "processing" | null
  >(null);
  // 各chunkの処理状況
  const [chunkProcessStatus, setChunkProcessStatus] =
    React.useState<ChunkProcessStatus | null>(null);
  // アップロード処理のoperationId（エラーリトライ時に利用）
  const [operationId, setOperationId] = React.useState<string | null>(null);

  const hasError = chunkProcessStatus?.some((each) => each.status === "error");
  // アップロード対象のレコード全て
  const [records, setRecords] = React.useState<OPGiftCardBulkUploadModelType>(
    [],
  );
  // 処理中のchunkデータセット
  const [chunkedData, setChunkedData] = React.useState<
    OPGiftCardBulkUploadModelType[] | null
  >(null);
  // 一括アップロードの操作
  const operationRef = React.useRef<OPGiftCardStockUploadOperation | null>(
    null,
  );

  // ローディング関連
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const isMutating = isFetching || isPending;
  const { toast } = useToast();
  const router = useRouter();

  // サンプルカードのダウンロードデータ（20件）
  // ギフトコードのみのシンプルなサンプル
  const sampleCardData = Array.from({ length: 20 }, (_, i) => ({
    giftCode: `${(i + 1).toString().padStart(2, "0")}ABCD${(i + 1).toString().padStart(2, "0")}`,
  }));

  // CSVダウンロード用のフィールドマップ
  const { onDownload } = useCsvDownload({
    fieldMap: sampleOPGiftCardCsvMap,
    downloadFileName: "op_gift_card_sample",
  });

  // データを分割してアップロードする。
  const chunkUpload = React.useCallback(
    async ({ data }: { data: OPGiftCardBulkUploadModelType }) => {
      setIsFetching(true);
      // dataを一定件数ごとに分離する。
      const chunkedData = chunkArray<OPGiftCardBulkUploadModelType[0]>(
        data,
        bulkUploadChunkSize,
      );
      const operation = operationRef.current;

      // 設定されているはず。
      if (!operation) {
        toast({
          variant: "destructive",
          title: errorMessages.UnexpectedError,
          description: "CSVファイルの形式が正しいかご確認ください。",
        });
        setIsFetching(false);
        return;
      }
      const chunkInfo: ChunkProcessStatus = chunkedData.map((each, index) => ({
        index,
        status: "pending",
        startCardNo: each[0].giftCode,
        endCardNo: each[each.length - 1].giftCode,
        recordCount: each.length,
        processed: 0,
      }));

      // 処理中のステータスを更新
      setChunkProcessStatus(chunkInfo);
      // 途中から再開するために保存
      setChunkedData(chunkedData);
      setOpenSheet("processing");

      // 履歴格納用のIDを取得
      const operationId = await startBulkUploadAction({
        pointRewardId,
        chunkInfo,
        operation,
      });
      if (!operationId.ok) {
        // エラー終了
        toast({
          title: "CSVアップロードが失敗しました。",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        });
        setIsFetching(false);
        return;
      }
      setOperationId(operationId.data.operationId);

      let successCount = 0;
      let errorCount = 0;

      // それぞれのchunkを処理する
      // chunkのループ処理
      for (const chunk of chunkedData) {
        // 処理中に更新
        setChunkProcessStatus((prev) => {
          if (!prev) return prev;
          return prev.map((each) => {
            if (each.startCardNo === chunk[0].giftCode) {
              return {
                ...each,
                status: "processing",
              };
            }
            return each;
          });
        });
        // サーバー処理の呼び出し
        const result = await bulkUploadOPGiftCardStockAction({
          data: chunk,
          operation,
          operationId: operationId.data.operationId,
          pointRewardId,
        });
        // 処理結果でステータス更新
        setChunkProcessStatus((prev) => {
          if (!prev) return prev;
          // indexが一致するものを更新
          // result.okならsuccessに、それ以外はerrorにする。
          return prev.map((each) => {
            if (each.startCardNo === chunk[0].giftCode) {
              return {
                ...each,
                status: result.ok ? "success" : "error",
                processed: result.ok ? result.data.processed : 0,
              };
            }
            return each;
          });
        });
        if (result.ok === true) {
          // 続ける
          // stateに結果を保存
          successCount = successCount + chunk.length;
        } else {
          errorCount = errorCount + chunk.length;
        }
      }
      setIsFetching(false);

      if (errorCount > 0) {
        // エラー終了
        toast({
          title: "CSVアップロードが失敗しました。",
          description: `${successCount.toLocaleString()}件の${operation === OPGiftCardStockUploadOperationEnum.ADD ? "登録" : "削除"}が完了し、${errorCount.toLocaleString()}件のエラーが発生しました。`,
        });
      } else {
        // 全て成功
        toast({
          title: "CSVアップロードが完了しました。",
          description: `${successCount.toLocaleString()}件の${operation === OPGiftCardStockUploadOperationEnum.ADD ? "登録" : "削除"}が完了しました。`,
        });
      }
    },
    [toast, pointRewardId],
  );

  // エラーのリトライ
  const retryError = React.useCallback(async () => {
    setIsFetching(true);
    // dataを一定件数ごとに分離する。
    const operation = operationRef.current;
    if (!chunkedData || !chunkProcessStatus || !operationId) {
      toast({
        variant: "destructive",
        title: "エラーをリトライできません。",
        description:
          "リトライ対象のデータが存在しないため、リトライできませんでした。",
      });
      setIsFetching(false);
      return;
    }

    // 設定されているはず。
    if (!operation) {
      toast({
        variant: "destructive",
        title: errorMessages.UnexpectedError,
        description: "CSVファイルの形式が正しいかご確認ください。",
      });
      setIsFetching(false);
      return;
    }
    // エラー分のみを処理する。
    const target = chunkedData.filter((chunk) => {
      const process = chunkProcessStatus.find(
        (each) => each.startCardNo === chunk[0].giftCode,
      );
      if (process && process.status !== "success") {
        return true;
      }
      return false;
    });

    // エラー分を処理中に更新
    setChunkProcessStatus(
      chunkProcessStatus.map((each) =>
        each.status !== "success"
          ? {
              ...each,
              status: "pending",
            }
          : each,
      ),
    );
    let successCount = 0;
    let errorCount = 0;

    // それぞれのchunkを処理する
    // chunkのループ処理
    for (const chunk of target) {
      // 処理中のステータスを更新
      setChunkProcessStatus((prev) => {
        if (!prev) return prev;
        // indexが一致するものを更新
        // result.okならsuccessに、それ以外はerrorにする。
        return prev.map((each) => {
          if (each.startCardNo === chunk[0].giftCode) {
            return {
              ...each,
              status: "processing",
            };
          }
          return each;
        });
      });

      // サーバー処理の呼び出し
      const result = await bulkUploadOPGiftCardStockAction({
        data: chunk,
        operation,
        operationId,
        pointRewardId,
      });

      // 処理中のステータスを更新
      setChunkProcessStatus((prev) => {
        if (!prev) return prev;
        // indexが一致するものを更新
        // result.okならsuccessに、それ以外はerrorにする。
        return prev.map((each) => {
          if (each.startCardNo === chunk[0].giftCode) {
            return {
              ...each,
              status: result.ok ? "success" : "error",
              processed: result.ok ? result.data.processed : 0,
            };
          }
          return each;
        });
      });
      if (result.ok === true) {
        successCount = successCount + chunk.length;
      } else {
        errorCount = errorCount + chunk.length;
      }
    }
    setIsFetching(false);

    if (errorCount > 0) {
      // エラー終了
      toast({
        title: "CSVアップロードが失敗しました。",
        description: `${successCount.toLocaleString()}件の${operation === OPGiftCardStockUploadOperationEnum.ADD ? "登録" : "削除"}が完了し、${errorCount.toLocaleString()}件のエラーが発生しました。`,
      });
    } else {
      // 全て成功
      toast({
        title: "CSVアップロードが完了しました。",
        description: `${successCount.toLocaleString()}件の${operation === OPGiftCardStockUploadOperationEnum.ADD ? "登録" : "削除"}が完了しました。`,
      });
    }
  }, [chunkProcessStatus, chunkedData, operationId, toast, pointRewardId]);

  return (
    <>
      <div className="flex flex-row justify-end">
        {/* CSVアップロードメニュー */}
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              aria-expanded={open}
              className="justify-between"
              disabled={isMutating}
              // biome-ignore lint/a11y/useSemanticElements: <explanation>
              role="combobox"
              variant="outline"
            >
              CSV
              <ChevronDown className="ml-2 size-4 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-fit p-1">
            <DropdownMenuItem
              onClick={async () => {
                const input = document.getElementById(
                  imageUploadInputElementId,
                );
                operationRef.current = OPGiftCardStockUploadOperationEnum.ADD;
                if (input) {
                  input?.click();
                }
                setOpen(false);
              }}
            >
              <FileInputIcon className="mr-2 size-4" />
              一括アップロード
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={async () => {
                const input = document.getElementById(
                  imageUploadInputElementId,
                );
                operationRef.current =
                  OPGiftCardStockUploadOperationEnum.DELETE;
                if (input) {
                  input?.click();
                }
                setOpen(false);
              }}
            >
              <FileXIcon className="mr-2 size-4" />
              一括削除アップロード
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                // サンプルカードデータをダウンロード
                onDownload(sampleCardData);
                setOpen(false);
              }}
            >
              <DownloadIcon className="mr-2 size-4" />
              サンプルダウンロード
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {/* ファイル選択用のフォーム */}
        <input
          className="hidden"
          id={imageUploadInputElementId}
          type="file"
          onChange={async (event) => {
            if (!event.target.files) {
              return;
            }
            const file = event.target.files[0];
            // 同じファイル名が２回目発火しなくなるので空にしておく。
            event.target.value = "";
            setIsFetching(true);
            Papa.parse(file, {
              complete: (result) => {
                const rawData = result.data as Record<string, string>[];

                // 「ギフトコード」カラムを探す
                // ヘッダー名は柔軟に対応（ギフトコード、giftCode など）
                const firstRow = rawData[0];
                if (!firstRow) {
                  toast({
                    variant: "destructive",
                    title: "CSVファイルが空です。",
                    description:
                      "データが含まれたCSVファイルを選択してください。",
                  });
                  setIsFetching(false);
                  return;
                }

                // ギフトコードのカラム名を特定
                const headers = Object.keys(firstRow);
                const giftCodeHeader = headers.find((h) => {
                  const normalized = h.trim();
                  return (
                    normalized === "ギフトコード" || normalized === "giftCode"
                  );
                });

                if (!giftCodeHeader) {
                  toast({
                    variant: "destructive",
                    title: "ギフトコードカラムが見つかりません。",
                    description:
                      "CSVに「ギフトコード」というヘッダーのカラムが必要です。",
                  });
                  setIsFetching(false);
                  return;
                }

                // ギフトコードカラムからデータを抽出
                const extractedData = rawData
                  .map((row) => ({
                    giftCode: row[giftCodeHeader]?.trim(),
                  }))
                  .filter((row) => row.giftCode && row.giftCode.length > 0);

                const parsed = safeParse(
                  OPGiftCardBulkUploadModel,
                  extractedData,
                );
                if (!parsed.success || parsed.output.length === 0) {
                  console.error("CSV parse error:", parsed);
                  toast({
                    variant: "destructive",
                    title:
                      "ファイルの読み取り時に想定外のエラーが発生しました。",
                    description: "CSVファイルの形式が正しいかご確認ください。",
                  });
                  setIsFetching(false);
                  return;
                }
                const parsedData = parsed.output;
                // 確認画面を表示する。
                setRecords(parsedData);
                setOpenSheet("check");
                setIsFetching(false);
              },
              error() {
                toast({
                  variant: "destructive",
                  title: "ファイルの読み取り時に想定外のエラーが発生しました。",
                  description: "CSVファイルの形式が正しいかご確認ください。",
                });
              },
              header: true,
              skipEmptyLines: true,
            });
          }}
        />
      </div>
      {/* アップロード前に内容を確認 */}
      <Sheet
        open={openSheet === "check" && records.length > 0}
        onOpenChange={(open) => {
          // 閉じられた時
          if (!open) {
            // ステータスをリセット
            setChunkProcessStatus(null);
            setChunkedData(null);
            // 画面のrefresh
            startTransition(() => {
              router.refresh();
            });
            setOperationId(null);
            operationRef.current = null;
          }
          setOpenSheet(null);
        }}
      >
        <SheetContent className="flex w-full max-w-96 flex-col">
          <SheetHeader>
            <SheetTitle>{`CSV一括${operationRef.current === OPGiftCardStockUploadOperationEnum.ADD ? "登録" : "削除"} 内容`}</SheetTitle>
            <SheetDescription>
              最初の10件と最後の1件のみ表示しています。「アップロード開始」ボタンでアップロードを開始します。
            </SheetDescription>
          </SheetHeader>
          <div className="w-full overflow-y-auto overflow-x-hidden rounded-md border p-2">
            <Table>
              <TableCaption>対象カード一覧</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">ギフトコード</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* recordsの最初の10のみループして表示する。 */}
                {records.slice(0, 10).map((each, index) => (
                  <TableRow key={index}>
                    <TableCell>{each.giftCode}</TableCell>
                  </TableRow>
                ))}
                {/* 最後の１件を表示する */}
                {records.length > 10 && (
                  <>
                    <TableRow>
                      <TableCell
                        // 縦書きにする
                        className="h-6 text-center [writing-mode:vertical-rl]"
                      >
                        ...
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        {records[records.length - 1].giftCode}
                      </TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </Table>
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button variant="outline">閉じる</Button>
            </SheetClose>
            <Button
              disabled={isMutating}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (records.length > 0) {
                  //アップロード処理開始
                  chunkUpload({ data: records });
                }
              }}
            >
              アップロード開始
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {/* アップロード中のステータスを表示するシート */}
      {chunkProcessStatus && (
        <Sheet
          open={openSheet === "processing"}
          onOpenChange={(open) => {
            // 閉じられた時
            if (!open) {
              // ステータスをリセット
              setChunkProcessStatus(null);
              setChunkedData(null);
              // 画面のrefresh
              startTransition(() => {
                router.refresh();
              });
              setOperationId(null);
              operationRef.current = null;
            }
            setOpenSheet(open ? "processing" : null);
          }}
        >
          <SheetContent className="flex w-full max-w-full flex-col sm:w-5/6 sm:max-w-5/6">
            <SheetHeader>
              <SheetTitle>{`CSV一括${operationRef.current === OPGiftCardStockUploadOperationEnum.ADD ? "登録" : "削除"}アップロード処理状況`}</SheetTitle>
              <SheetDescription>
                一括処理を行っています。ブラウザを閉じないでください。
              </SheetDescription>
            </SheetHeader>
            <div className="w-full overflow-y-auto overflow-x-hidden rounded-md border p-2">
              <Table>
                <TableCaption>処理ステータス一覧</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">処理番号</TableHead>
                    <TableHead className="w-[100px]">
                      開始ギフトコード
                    </TableHead>
                    <TableHead className="w-[100px]">
                      終了ギフトコード
                    </TableHead>
                    <TableHead className="w-[50px]">対象件数</TableHead>
                    <TableHead className="w-[50px]">処理済件数</TableHead>

                    <TableHead className="w-[100px]">処理ステータス</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {chunkProcessStatus.map((each, index) => (
                    <TableRow key={index}>
                      <TableCell>{each.index}</TableCell>
                      <TableCell>{each.startCardNo}</TableCell>
                      <TableCell>{each.endCardNo}</TableCell>
                      <TableCell>{each.recordCount.toLocaleString()}</TableCell>
                      <TableCell>{each.processed.toLocaleString()}</TableCell>
                      <TableCell>
                        {each.status === "pending" ? (
                          <Tag variant="secondary">未処理</Tag>
                        ) : each.status === "processing" ? (
                          <Tag variant="secondary">
                            {" "}
                            <Loader2 className="mr-2 size-4 animate-spin" />
                            処理中
                          </Tag>
                        ) : each.status === "success" ? (
                          <Tag variant="default">完了</Tag>
                        ) : each.status === "error" ? (
                          <Tag variant="destructive">エラー</Tag>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <SheetFooter>
              {hasError && (
                <Button
                  disabled={isMutating}
                  variant="destructive"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    retryError();
                  }}
                >
                  エラーをリトライ
                </Button>
              )}
              <SheetClose asChild>
                <Button variant="default">閉じる</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

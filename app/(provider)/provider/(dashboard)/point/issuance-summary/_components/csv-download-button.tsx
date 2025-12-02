"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { DateTime, dateFormat } from "@/core/lib/date";
import { useCsvDownload } from "@/core/lib/hooks/use-csv-download";
import { DownloadIcon, Loader2 } from "lucide-react";
import { useTransition } from "react";
import { listPointIssuanceSummaryByMerchantDivisionForCsvAction } from "../_service/list-point-issuance-summary-by-merchant-division-for-csv-action";
import { listPointIssuanceSummaryForCsvAction } from "../_service/list-point-issuance-summary-for-csv-action";

type Props = {
  tab: "event" | "merchant-division";
};

/**
 * ポイント発行集計リストのCSVダウンロードボタン
 * 全データを取得してCSVダウンロードを実行する
 * @returns
 */
export function CsvDownloadButton({ tab }: Props) {
  const [isFetching, startTransition] = useTransition();
  const { toast } = useToast();

  const fieldMap =
    tab === "event"
      ? [
          {
            field: "name",
            label: "イベント名",
          },
          {
            field: "issuanceCount",
            label: "付与数",
          },
        ]
      : [
          {
            field: "sponsor",
            label: "主催",
          },
          {
            field: "issuanceCount",
            label: "付与数",
          },
        ];

  const { onDownload, loading } = useCsvDownload({
    downloadFileName: `point-issuance-summary-${tab}-${dateFormat(
      DateTime.now().toJSDate(),
      "yyyyMMddHHmmss",
    )}`,
    fieldMap,
  });
  const isMutating = isFetching || loading;

  /**
   * ポイント発行集計リストのCSVダウンロード
   */
  const handleDownload = () => {
    startTransition(async () => {
      try {
        if (isMutating) return;

        // タブに応じて適切なデータ取得関数を呼び出し
        const result =
          tab === "event"
            ? await listPointIssuanceSummaryForCsvAction()
            : await listPointIssuanceSummaryByMerchantDivisionForCsvAction();

        if (!result.ok) {
          toast({
            title: "CSVダウンロードに失敗しました",
            variant: "destructive",
          });
          return;
        }

        onDownload(result.data);
      } catch {
        toast({
          title: "CSVダウンロードに失敗しました",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleDownload}
      disabled={isMutating}
    >
      {isMutating ? (
        <Loader2 className="mr-2 size-4 animate-spin" />
      ) : (
        <DownloadIcon className="mr-2 size-4" />
      )}
      CSVダウンロード
    </Button>
  );
}

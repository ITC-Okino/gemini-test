"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { DateTime, dateFormat } from "@/core/lib/date";
import { useCsvDownload } from "@/core/lib/hooks/use-csv-download";
import { DownloadIcon, Loader2 } from "lucide-react";
import { useTransition } from "react";
import { listPointRewardUsageHistoriesForCsvAction } from "../_service/list-point-reward-usage-histories-for-csv-action";
import { pointRewardUsageHistoryCsvMap } from "./point-reward-usage-history-csv-map";

type Props = {
  merchantId: string;
};

/**
 * ポイント交換商品利用履歴リストのCSVダウンロードボタン
 * 全データを取得してCSVダウンロードを実行する
 * @returns
 */
export function CsvDownloadButton({ merchantId }: Props) {
  const [isFetching, startTransition] = useTransition();
  const { toast } = useToast();
  const { onDownload, loading } = useCsvDownload({
    downloadFileName: `point-reward-usage-history-${merchantId}-${dateFormat(
      DateTime.now().toJSDate(),
      "yyyyMMddHHmmss",
    )}`,
    fieldMap: pointRewardUsageHistoryCsvMap,
  });
  const isMutating = isFetching || loading;

  /**
   * ポイント交換商品利用履歴データをCSVダウンロードする
   * @returns
   */
  const handleDownload = () => {
    startTransition(async () => {
      try {
        if (isMutating) return;

        const result =
          await listPointRewardUsageHistoriesForCsvAction(merchantId);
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

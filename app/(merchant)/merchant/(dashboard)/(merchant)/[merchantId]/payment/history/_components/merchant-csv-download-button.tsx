"use client";

import { paymentHistoryCsvMap } from "@/app/_components/payment/history/payment-history-list-csv-map";
import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { DateTime, dateFormat } from "@/core/lib/date";
import { useCsvDownload } from "@/core/lib/hooks/use-csv-download";
import { DownloadIcon, Loader2 } from "lucide-react";
import { useTransition } from "react";
import { listMerchantPaymentHistoriesForCsvAction } from "../_service/list-merchant-payment-histories-for-csv-action";

type Props = {
  merchantId: string;
};

/**
 * 加盟店決済履歴リストのCSVダウンロードボタン
 * 全データを取得してCSVダウンロードを実行する
 * @returns
 */
export function MerchantCsvDownloadButton({ merchantId }: Props) {
  const [isFetching, startTransition] = useTransition();
  const { toast } = useToast();
  const { onDownload, loading } = useCsvDownload({
    downloadFileName: `payment-history-${merchantId}-${dateFormat(DateTime.now().toJSDate(), "yyyyMMddHHmmss")}`,
    fieldMap: paymentHistoryCsvMap,
  });
  const isMutating = isFetching || loading;

  const handleDownload = () => {
    startTransition(async () => {
      try {
        if (isMutating) return;

        const result =
          await listMerchantPaymentHistoriesForCsvAction(merchantId);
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

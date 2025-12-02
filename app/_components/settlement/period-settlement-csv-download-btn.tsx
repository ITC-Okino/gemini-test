"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { useCsvDownload } from "@/core/lib/hooks/use-csv-download";
import { DownloadIcon, Loader2 } from "lucide-react";
import { useTransition } from "react";

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type dataType = Array<Record<string, any>>;

type CSVDownloadProps = {
  fieldMap: {
    field: string;
    label: string;
  }[];
  downloadFileName: string;
};

type Props =
  | {
      data: dataType;
      csvDownload: CSVDownloadProps;
      fetchData?: undefined;
    }
  | {
      data?: undefined;
      csvDownload: CSVDownloadProps;
      fetchData: () => Promise<dataType>;
    };
/**
 * 精算データをCSVダウンロードするボタン
 */
export default function PeriodSettlementCsvDownloadBtn({
  data,
  csvDownload,
  fetchData,
}: Props) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  // CSVダウンロード用のフィールドマップ
  const { onDownload, loading } = useCsvDownload({
    fieldMap: csvDownload.fieldMap,
    downloadFileName: csvDownload.downloadFileName,
  });

  const isMutating = isPending || loading;

  return (
    <Button
      disabled={isMutating}
      variant="default"
      onClick={async () => {
        startTransition(async () => {
          try {
            // データを取得
            const downloadData = data ?? (await fetchData());
            // ダウンロード
            onDownload(downloadData);
          } catch {
            toast({
              title: "CSVダウンロードに失敗しました",
              variant: "destructive",
            });
          }
        });
      }}
    >
      {isMutating ? (
        <Loader2 className="mr-2 size-4 animate-spin" />
      ) : (
        <DownloadIcon className="mr-2 size-4" />
      )}
      CSV
    </Button>
  );
}

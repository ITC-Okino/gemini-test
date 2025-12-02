"use client";

import CsvMenu from "@/core/components/csv/csv-menu";
import CsvUploadButton from "@/core/components/csv/csv-upload-button";
import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { DateTime, dateFormat } from "@/core/lib/date";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { useCsvDownload } from "@/core/lib/hooks/use-csv-download";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { prefectureOptions } from "@/core/lib/options/prefecture-options";
import type { CsvFieldMap } from "@/core/types/csv";
import { ActiveStatusEnum } from "@/db/enum";
import { Download, Loader2 } from "lucide-react";
import { useTransition } from "react";
import { listMerchantsCsvDownloadAction } from "../_service/csv/list-merchants-csv-download-action";
import { merchantListCsvUploadAction } from "../_service/csv/merchant-list-csv-upload-action";
import { merchantListCsvUploadMap } from "../_service/csv/merchant-list-csv-upload-map";
import {
  CsvUploadMerchantCreateModel,
  CsvUploadMerchantUpdateModel,
} from "../_service/models";

// 加盟店一覧画面のCSVダウンロード用のフィールドマップ（一覧表示項目のみ）
const merchantListCsvDownloadMap: CsvFieldMap = [
  {
    field: "customId",
    label: "加盟店ID",
  },
  {
    field: "name",
    label: "加盟店名",
  },
  {
    field: "address.zip",
    label: "郵便番号",
  },
  {
    field: "address.prefecture",
    label: "都道府県",
    displayFn: (value) =>
      getOptionName({
        id: value as string,
        options: prefectureOptions,
      }) ?? "",
  },
  {
    field: "address.city",
    label: "市区町村",
  },
  {
    field: "address.address1",
    label: "番地・建物名",
  },
  {
    field: "tel",
    label: "電話番号",
  },
  {
    field: "status",
    label: "ステータス",
    valueMap: [
      { csv: "有効", value: ActiveStatusEnum.ACTIVE },
      { csv: "無効", value: ActiveStatusEnum.INACTIVE },
    ],
  },
];

/**
 * 加盟店一覧画面のCSVダウンロード用のメニューとCSVダウンロード・アップロードボタン
 * @returns
 */
export default function MerchantCsvMenu() {
  const [isFetching, startTransition] = useTransition();
  const { toast } = useToast();
  const { loading, onDownload } = useCsvDownload({
    downloadFileName: `merchants-${dateFormat(DateTime.now().toJSDate(), "yyyyMMddHHmmss")}`,
    fieldMap: merchantListCsvDownloadMap,
  });
  const isMutating = isFetching || loading;

  async function onClickDownload() {
    startTransition(async () => {
      try {
        if (isMutating) return;

        const result = await listMerchantsCsvDownloadAction();
        if (result.ok === true) {
          onDownload(result.data);
        } else {
          toast({
            variant: "destructive",
            title: "CSVダウンロードに失敗しました",
            description: errorMessages.SERVER_RESPONSE_ERROR,
          });
        }
      } catch {
        toast({
          title: "CSVダウンロードに失敗しました",
          variant: "destructive",
        });
      }
    });
  }

  return (
    <CsvMenu
      disabled={false}
      csvUploadButton={
        <CsvUploadButton
          action={merchantListCsvUploadAction}
          fieldMap={merchantListCsvUploadMap}
          models={{
            create: CsvUploadMerchantCreateModel,
            update: CsvUploadMerchantUpdateModel,
          }}
          title="加盟店一括登録・更新"
        />
      }
      csvDownloadButton={
        <Button
          className="w-full justify-start"
          disabled={isMutating}
          size="sm"
          variant={"ghost"}
          onClick={onClickDownload}
        >
          {isMutating ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Download className="mr-2 size-4" />
          )}
          ダウンロード
        </Button>
      }
    />
  );
}

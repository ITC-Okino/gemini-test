"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { DateTime, dateFormat } from "@/core/lib/date";
import { userAccountAddressWithZipDisplayFn } from "@/core/lib/display-fn";
import { useCsvDownload } from "@/core/lib/hooks/use-csv-download";
import { ActiveStatusEnum } from "@/db/enum";
import { DownloadIcon, Loader2 } from "lucide-react";
import { useTransition } from "react";
import { listUserAccountsForCsvAction } from "../_service/list-user-accounts-for-csv-action";

const fieldMap = [
  {
    field: "id",
    label: "ユーザーID",
  },
  {
    field: "name",
    label: "氏名",
  },
  {
    field: "kana",
    label: "ふりがな",
  },
  {
    field: "tel",
    label: "電話番号",
  },
  {
    field: "user.email",
    label: "メールアドレス",
  },
  {
    field: "address",
    label: "住所",
  },
  {
    field: "status",
    label: "ステータス",
    valueMap: [
      {
        value: ActiveStatusEnum.ACTIVE,
        csv: "利用中",
      },
      {
        value: ActiveStatusEnum.INACTIVE,
        csv: "利用停止中",
      },
    ],
  },
];

/**
 * ユーザーアカウント一覧のCSVダウンロードボタン
 * 全データを取得してCSVダウンロードを実行する
 * @returns
 */
export function CsvDownloadButton() {
  const [isFetching, startTransition] = useTransition();
  const { toast } = useToast();
  const { onDownload, loading } = useCsvDownload({
    downloadFileName: `user-accounts-${dateFormat(DateTime.now().toJSDate(), "yyyyMMddHHmmss")}`,
    fieldMap: fieldMap,
  });
  const isMutating = isFetching || loading;

  const handleDownload = () => {
    startTransition(async () => {
      try {
        if (isMutating) return;

        const result = await listUserAccountsForCsvAction();
        if (!result.ok) {
          toast({
            title: "CSVダウンロードに失敗しました",
            variant: "destructive",
          });
          return;
        }

        // データを住所用に整形
        const formattedUsers = result.data.map((user) => ({
          ...user,
          address: userAccountAddressWithZipDisplayFn({
            zip: user.zip,
            prefecture: user.prefecture,
            city: user.city,
            address1: user.address1,
          }),
        }));

        onDownload(formattedUsers);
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

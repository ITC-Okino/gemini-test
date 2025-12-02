import Link from "next/link";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/core/components/ui/card";
import { cn } from "@/core/lib/utils";
import { getProviderCardStockInfo } from "../_service/get/get-provider-card-stock-info";
import ProviderCardStockAlertForm from "./provider-card-stock-alert-form";

/**
 * [概要]
 * カード在庫情報を表示するコンポーネント
 */
export default async function ProviderCardStockInfo() {
  const cardStockInfo = await getProviderCardStockInfo();
  // 「以下」なので同数も対象とする
  const caution = cardStockInfo.stock <= cardStockInfo.alert;
  return (
    <Card className="w-[350px]">
      <CardHeader>
        <CardTitle className="text-base">残りカード枚数</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-end gap-2">
          <span
            className={cn(
              "text-h1",
              caution && "font-bold text-4xl text-destructive leading-10",
            )}
          >
            {cardStockInfo.stock.toLocaleString()}
          </span>
          <span>枚</span>
        </div>
        <div className="whitespace-pre-line text-muted-foreground text-small">{`合計枚数: ${cardStockInfo.total.toLocaleString()}枚`}</div>
        <div className="text-muted-foreground text-small">{`アクティベート済み: ${cardStockInfo.activated.toLocaleString()}枚`}</div>
        {cardStockInfo.invalid >= 0 && (
          <Link
            className="text-muted-foreground text-primary-700 text-small underline"
            href={"./card-stock/invalid"}
            prefetch={false}
          >{`無効：${cardStockInfo.invalid.toLocaleString()}枚`}</Link>
        )}
        {/* アラート設定フォーム */}
        <ProviderCardStockAlertForm data={cardStockInfo} />
      </CardContent>
    </Card>
  );
}

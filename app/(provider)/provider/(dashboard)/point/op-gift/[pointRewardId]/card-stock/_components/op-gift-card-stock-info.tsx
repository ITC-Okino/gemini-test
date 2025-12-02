import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/core/components/ui/card";
import { cn } from "@/core/lib/utils";
import { getOPGiftCardStockInfo } from "../_service/get/get-op-gift-card-stock-info";
import OPGiftCardStockAlertForm from "./op-gift-card-stock-alert-form";

type Props = {
  pointRewardId: string;
};

/**
 * [概要]
 * OPギフトコード在庫情報を表示するコンポーネント
 */
export default async function OPGiftCardStockInfo({ pointRewardId }: Props) {
  const cardStockInfo = await getOPGiftCardStockInfo(pointRewardId);
  // 「以下」なので同数も対象とする
  const caution = cardStockInfo.stock <= cardStockInfo.alert;
  return (
    <Card className="w-[350px]">
      <CardHeader>
        <CardTitle className="text-base">残りギフトコード数</CardTitle>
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
          <span>件</span>
        </div>
        <div className="whitespace-pre-line text-muted-foreground text-small">{`合計件数: ${cardStockInfo.total.toLocaleString()}件`}</div>
        <div className="text-muted-foreground text-small">{`アクティベート済み: ${cardStockInfo.activated.toLocaleString()}件`}</div>
        {/* アラート設定フォーム */}
        <OPGiftCardStockAlertForm
          pointRewardId={pointRewardId}
          data={cardStockInfo}
        />
      </CardContent>
    </Card>
  );
}

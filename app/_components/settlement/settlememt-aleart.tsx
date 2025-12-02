import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/core/components/ui/alert";
import { AlertCircle } from "lucide-react";

type SettlementAlertProps = {
  type: "processing" | "failed";
};

export function SettlementAlert({ type }: SettlementAlertProps) {
  const title =
    type === "processing"
      ? "精算データを再作成しています"
      : "精算データの再作成に失敗しました";

  const description =
    type === "processing"
      ? "この処理には数分かかる場合があります。時間をおいて再度アクセスしてください。"
      : "再作成を再度実行するか、システム管理者にお問い合わせください。";

  return (
    <Alert
      className="flex p-4"
      variant={type === "processing" ? "default" : "destructive"}
    >
      <AlertCircle className="size-6" />
      <div className="flex flex-col gap-1">
        <AlertTitle className="mb-0 ml-2 leading-6">{title}</AlertTitle>
        <AlertDescription className="ml-2">{description}</AlertDescription>
      </div>
    </Alert>
  );
}

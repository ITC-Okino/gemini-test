import { AlertCircle } from "lucide-react";

/**
 * [概要]
 * 店舗が非公開状態であることを示すアラートカードコンポーネント
 *
 * [詳細]
 * - 店舗が非公開状態の場合に表示される警告メッセージ
 * - 決済・チャージ機能が利用できないことを通知
 * - 管理者への問い合わせを促すメッセージを表示
 */
export function UnpublishedStoreAlertCard() {
  return (
    <div className="flex gap-4 rounded-xl bg-destructive p-4">
      <AlertCircle className="h-6 w-6 flex-shrink-0 text-white" />
      <div className="flex flex-col">
        <div className="text-white">この店舗は非公開になっています</div>
        <div className="mt-1 text-sm text-white">
          非公開になっているため、決済・チャージ機能がご利用いただけません。公開にするには管理者にお問い合わせください。
        </div>
      </div>
    </div>
  );
}

import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { isOdakyuOneOPGiftEnabled } from "@/core/lib/utils/process";
import { notFound } from "next/navigation";

/**
 * [概要]
 * OPギフトコード無効一覧
 * TODO: 無効なカードの一覧を表示する機能を実装するのか確認（invalidフィールドが削除されたため不要かもしれません）
 */
export default async function OPGiftCardInvalidPage() {
  // OPギフト機能が有効でない場合は404を返す
  if (!isOdakyuOneOPGiftEnabled) {
    notFound();
  }
  // const invalidCards = await listInvalidOPGiftCard();

  return (
    <DashboardShell>
      <DashboardHeader heading={"無効なOPギフトコード"} />
      <div className="text-muted-foreground">
        無効なカードの一覧機能は今後実装予定です。
      </div>
      {/* <OPGiftInvalidCardList data={invalidCards.data} /> */}
    </DashboardShell>
  );
}

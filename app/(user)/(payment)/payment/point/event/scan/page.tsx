import Subheader from "@/app/(user)/_components/subheader";
import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import PointEventQRScanner from "./_components/point-event-qr-scanner";

/**
 * [概要]
 * スキャンして支払う。
 *
 * [補足]
 * - QRコードリーダーでQRコードを読み取る。
 * - QRコードを読み取ったら、支払い金額入力画面を表示し、支払い処理を行う。
 */
export default async function Page() {
  // ログイン済みの利用者であることを確認する
  await checkUserWithAccount();

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="スキャン" backButton />

      <div className="bg-background p-2 text-center">
        QRコードを読み取ってください
      </div>

      <div className="relative flex flex-grow flex-col gap-3 bg-black">
        <PointEventQRScanner />
      </div>
    </div>
  );
}

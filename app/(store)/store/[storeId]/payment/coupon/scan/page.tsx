import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import Subheader from "@/app/(user)/_components/subheader";
import { siteConfig } from "@/app/_config/site-config";
import { notFound } from "next/navigation";
import PointRewardQRScanner from "./_components/point-reward-qr-scanner";

type Props = {
  params: Promise<{
    storeId: string;
  }>;
};

/**
 * [概要]
 * スキャンしてクーポンを読み取る
 *
 * [補足]
 * - QRコードリーダーでQRコードを読み取る
 * - QRコードを読み取ったら、クーポン情報を取得し利用済み処理を行う
 */
export default async function Page(props: Props) {
  const { storeId } = await props.params;

  if (siteConfig.couponMode !== "qr") {
    return notFound();
  }

  // 店舗アカウントを確認
  await checkStoreUserAccess(storeId);

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="スキャン" backButton />

      <div className="bg-background p-2 text-center">
        QRコードを読み取ってください
      </div>

      <div className="relative flex flex-grow flex-col gap-3 bg-black">
        <PointRewardQRScanner storeId={storeId} />
      </div>
    </div>
  );
}

import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import Subheader from "@/app/(user)/_components/subheader";
import { redirect } from "next/navigation";
import DevPaymentCPMEntrySubmitter from "../../_components/dev-payment-cpm-entry-submitter";
import PaymentCPMQrScanner from "../../_components/payment-cpm-qr-scanner";

type Props = {
  params: Promise<{
    storeId: string;
  }>;
  searchParams: Promise<{
    volume?: number;
  }>;
};

/**
 * [概要]
 * スキャンして支払う
 *
 * [補足]
 * - QRコードリーダーでQRコードを読み取る
 * - QRコードを読み取ったら、支払い金額入力画面を表示し、支払い処理を行う。
 */
export default async function Page(props: Props) {
  const [{ storeId }, { volume }] = await Promise.all([
    props.params,
    props.searchParams,
  ]);

  // 支払い金額がない場合はリダイレクト
  if (!volume) {
    return redirect(`/store/${storeId}/payment/charge`);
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
        <PaymentCPMQrScanner
          storeId={storeId}
          volume={volume}
          confirmPath="/charge/confirm"
        />

        {/** 開発者用ボタン */}
        {process.env.APP_ENV === "development" ? (
          <div className="absolute bottom-0 left-0 flex w-full flex-col gap-3 p-3">
            <DevPaymentCPMEntrySubmitter
              environment={process.env.APP_ENV}
              storeId={storeId}
              volume={volume}
              confirmPath="/charge/confirm"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

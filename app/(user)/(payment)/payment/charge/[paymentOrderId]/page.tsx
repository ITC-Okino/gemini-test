import Subheader from "@/app/(user)/_components/subheader";
import { siteConfig } from "@/app/_config/site-config";
import PaymentCpmCardsToken from "../../_components/payment-cpm-cards-token";
import { getActivePaymentWithRedirect } from "../../_service/get-active-payment-with-redirect";
import { getUserAccountCard } from "../../_service/get-user-account-card";
import { PaymentChargeStoreLink } from "../_components/payment-charge-store-link";
type Props = {
  params: Promise<{
    paymentOrderId: string;
  }>;
};

/**
 * [概要]
 * CPM チャージページ。
 *
 * [詳細]
 * - QRコード表示
 */
export default async function Page(props: Props) {
  const { paymentOrderId } = await props.params;

  // 利用者アカウントを確認して取得
  const [{ cardNo }] = await Promise.all([
    // 利用者アカウントのカード情報と残高を取得
    getUserAccountCard(),

    // 有効な PaymentOrder を取得し、有効でない場合はリダイレクトする
    getActivePaymentWithRedirect({ paymentOrderId }),
  ]);

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="現金チャージ" backButton />

      <div className="flex flex-grow flex-col gap-3 p-3">
        <PaymentCpmCardsToken
          paymentOrderId={paymentOrderId}
          cardNo={cardNo}
          shouldUsePoint={false}
          headerText={`${siteConfig.name}がご利用いただける店舗で\nバーコードをご提示ください。`}
        />

        <PaymentChargeStoreLink />
      </div>
    </div>
  );
}

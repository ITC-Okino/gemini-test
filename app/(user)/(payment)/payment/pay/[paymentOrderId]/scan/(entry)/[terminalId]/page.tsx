import Subheader from "@/app/(user)/_components/subheader";
import { getUserAccountCardWithBalance } from "@/app/(user)/_service/account/get-user-account-card-with-balance";
import { getUserShouldUsePoint } from "@/app/(user)/_service/account/get-user-should-use-point";
import { siteConfig } from "@/app/_config/site-config";
import { getActivePaymentWithRedirect } from "../../../../../_service/get-active-payment-with-redirect";
import { PaymentBalanceForm } from "../../../_components/payment-balance-form";
import PaymentInactiveChecker from "../../../_components/payment-inactive-checker";
import { getStoreByTerminalId } from "../../_service/get-store-by-terminal-id";
import { PaymentInfoLabels } from "./_components/payment-info-labels";
import { PaymentMPMForm } from "./_components/payment-mpm-form";

type Props = {
  params: Promise<{
    paymentOrderId: string;
    terminalId: string;
  }>;
  searchParams: Promise<{
    shouldUsePoint?: string;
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
  const { paymentOrderId, terminalId } = await props.params;
  const searchParams = await props.searchParams;

  // ポイント使用の有無を取得
  const shouldUsePoint =
    siteConfig.operationMode === "point"
      ? true
      : searchParams.shouldUsePoint
        ? searchParams.shouldUsePoint === "true"
        : await getUserShouldUsePoint().catch(() => true);

  // 店舗端末IDから店舗情報を取得する
  const [merchantStore, card, paymentOrder] = await Promise.all([
    // 店舗端末IDから店舗情報を取得する
    getStoreByTerminalId(terminalId),

    // 利用者アカウントのカード情報と残高を取得
    getUserAccountCardWithBalance(),

    // 有効な PaymentOrder を取得し、有効でない場合はリダイレクトする
    getActivePaymentWithRedirect({ paymentOrderId }),
  ]);

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="支払い" backButton />

      <div className="flex flex-grow flex-col gap-6 bg-background px-6 py-4">
        <PaymentInfoLabels
          name={merchantStore.name}
          genre={merchantStore.genre}
        />

        {/* 支払い金額入力フォーム */}
        <PaymentMPMForm
          merchantStoreId={merchantStore.id}
          paymentOrderId={paymentOrderId}
          valueBalance={card.balance.result.valueBalance || 0}
          pointBalance={card.balance.result.pointBalance || 0}
          shouldUsePoint={shouldUsePoint}
        />

        {/* 残高を表示する */}
        <PaymentBalanceForm
          valueBalance={card.balance.result.valueBalance || 0}
          pointBalance={card.balance.result.pointBalance || 0}
          shouldUsePoint={shouldUsePoint}
        />
      </div>

      {/* 30分経過していたら、Inactive画面に遷移する */}
      <PaymentInactiveChecker paymentOrderCreatedAt={paymentOrder.createdAt} />
    </div>
  );
}

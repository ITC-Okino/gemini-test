import Subheader from "@/app/(user)/_components/subheader";
import { getUserAccountCardWithBalance } from "@/app/(user)/_service/account/get-user-account-card-with-balance";
import { getUserShouldUsePoint } from "@/app/(user)/_service/account/get-user-should-use-point";
import { siteConfig } from "@/app/_config/site-config";
import { buttonVariants } from "@/core/components/ui/button";
import { ScanLine } from "lucide-react";
import Link from "next/link";
import PaymentCpmCardsToken from "../../_components/payment-cpm-cards-token";
import { getActivePaymentWithRedirect } from "../../_service/get-active-payment-with-redirect";
import { PaymentBalanceForm } from "./_components/payment-balance-form";
import PaymentInactiveChecker from "./_components/payment-inactive-checker";

type Props = {
  params: Promise<{
    paymentOrderId: string;
  }>;
  searchParams: Promise<{
    shouldUsePoint?: string;
  }>;
};

/**
 * [概要]
 * CPM 決済ページ。
 *
 * [詳細]
 * - QRコード表示
 * - 残高表示
 *
 * [補足]
 * - 「スキャンして支払う」ボタンから MPM 決済のページへ遷移できる。
 */
export default async function Page(props: Props) {
  const [{ paymentOrderId }, searchParams] = await Promise.all([
    props.params,
    props.searchParams,
  ]);

  // ポイント使用の有無を取得
  const shouldUsePoint =
    siteConfig.operationMode === "point"
      ? true
      : searchParams.shouldUsePoint
        ? searchParams.shouldUsePoint === "true"
        : await getUserShouldUsePoint().catch(() => true);

  // 利用者アカウントを確認して取得
  const [{ cardNo, balance }, paymentOrder] = await Promise.all([
    // 利用者アカウントのカード情報と残高を取得
    getUserAccountCardWithBalance(),

    // 有効な PaymentOrder を取得し、有効でない場合はリダイレクトする
    getActivePaymentWithRedirect({ paymentOrderId }),
  ]);

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="支払い" backButton />

      <div className="mb-3 flex flex-grow flex-col justify-between gap-3 p-3">
        <div className="flex flex-col gap-3">
          <PaymentCpmCardsToken
            paymentOrderId={paymentOrderId}
            cardNo={cardNo}
            shouldUsePoint={shouldUsePoint}
            // キーを設定することで、shouldUsePoint が変わるとコンポーネントが再生成されるようになる。
            key={`${paymentOrderId}-${shouldUsePoint ? "true" : "false"}`}
          />
          {/* カードの残高表を取得して表示する */}
          <PaymentBalanceForm
            valueBalance={balance.result.valueBalance}
            pointBalance={balance.result.pointBalance}
            shouldUsePoint={shouldUsePoint}
          />
        </div>

        <Link
          href={`/payment/pay/${paymentOrderId}/scan`}
          className={buttonVariants({
            className: "w-full justify-between px-8",
            size: "lg",
          })}
          prefetch={false}
        >
          <ScanLine className="size-4" />
          <span className="flex-grow text-center">スキャンして支払う</span>
        </Link>
      </div>

      {/* 30分経過していたら、Inactive画面に遷移する */}
      <PaymentInactiveChecker paymentOrderCreatedAt={paymentOrder.createdAt} />
    </div>
  );
}

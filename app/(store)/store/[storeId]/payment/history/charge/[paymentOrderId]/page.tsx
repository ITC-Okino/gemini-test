import Subheader from "@/app/(store)/store/_components/sub-header";
import { DashboardShell } from "@/core/components/shell";
import { UnexpectedError } from "@/core/lib/exceptions";
import { PaymentTypeEnum } from "@/db/enum";
import { PaymentDetailsCard } from "../../../_components/payment-details-card";
import { getPayment } from "../../../_service/get-payment";
import { BackToListButton } from "../../_components/back-to-list-button";
import { ChargeCancelSection } from "./_components/charge-cancel-section";

type Props = {
  params: Promise<{
    storeId: string;
    paymentOrderId: string;
  }>;
};

/**
 * [概要]
 * 店舗用決済履歴詳細（売上）ページ
 */
export default async function Page({ params }: Props) {
  const { storeId, paymentOrderId } = await params;

  // 決済情報を取得
  const payment = await getPayment({ storeId, paymentOrderId });
  if (payment.type !== PaymentTypeEnum.CHARGE) {
    throw new UnexpectedError("payment type is not USE");
  }

  return (
    <DashboardShell>
      <Subheader title="取引履歴" backButton={true} />

      <div className="flex flex-col gap-6 px-3">
        {/* 決済情報 */}
        <PaymentDetailsCard
          isChangeTypeBadgeColor={false}
          hiddenMerchantAndStore={true}
          payment={payment}
        />

        {/* 返金 */}
        <ChargeCancelSection storeId={storeId} payment={payment} />

        {/* 一覧へ戻るボタン */}
        <BackToListButton storeId={storeId} />
      </div>
    </DashboardShell>
  );
}

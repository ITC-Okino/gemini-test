import InvoiceLinks from "@/app/_components/settlement/invoice-links";
import PaymentDailySettlementList from "@/app/_components/settlement/payment-daily-settlement-list";
import { PaymentSettlementPeriodDisplay } from "@/app/_components/settlement/payment-settlement-peripd-display";
import PeriodSettlementCsvDownloadBtn from "@/app/_components/settlement/period-settlement-csv-download-btn";
import SettlementAllList from "@/app/_components/settlement/settlement-all-list";
import { listPaymentDailyMerchantSettlements } from "@/app/_service/settlement/list-payment-daily-merchant-settlements";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime, dateFormat } from "@/core/lib/date";
import { checkUserAccess } from "@/core/lib/role/check-user-access";

const fieldMap = [
  {
    field: "chargeAmount",
    label: "チャージ金額",
  },
  {
    field: "chargeFee",
    label: "チャージ手数料",
  },
  {
    field: "chargeFeeTax",
    label: "チャージ手数料/消費税",
  },
  {
    field: "chargeCancelAmount",
    label: "チャージ取消金額",
  },
  {
    field: "chargeCancelFee",
    label: "チャージ取消手数料",
  },
  {
    field: "chargeCancelFeeTax",
    label: "チャージ取消手数料/消費税",
  },
  {
    field: "settlementAmount",
    label: "決済金額",
  },
  {
    field: "settlementFee",
    label: "決済手数料",
  },
  {
    field: "settlementFeeTax",
    label: "決済手数料/消費税",
  },
  {
    field: "settlementCancelAmount",
    label: "決済取消金額",
  },
  {
    field: "settlementCancelFee",
    label: "決済取消手数料",
  },
  {
    field: "settlementCancelFeeTax",
    label: "決済取消手数料/消費税",
  },
  {
    field: "pointSettlementAmount",
    label: "ポイント決済金額",
  },
  {
    field: "pointSettlementFee",
    label: "ポイント決済手数料",
  },
  {
    field: "pointSettlementCancelAmount",
    label: "ポイント決済取消金額",
  },
  {
    field: "pointSettlementCancelFee",
    label: "ポイント決済取消手数料",
  },
  {
    field: "pointExchangeItemCount",
    label: "ポイント交換商品（表示型）発行件数",
  },
  {
    field: "pointExchangeItemUseCount",
    label: "ポイント交換商品（表示型）利用件数",
  },
  {
    field: "pointExchangeItemUseAmount",
    label: "ポイント交換商品（表示型）利用金額",
  },
  {
    field: "pointExchangeItemUseAmountTax",
    label: "ポイント交換商品（表示型）利用金額 消費税",
  },
];

type Props = {
  params: Promise<{
    settlementPeriod: string;
    merchantId: string;
  }>;
};

/**
 * [概要]
 * 加盟店の精算詳細画面
 */
export default async function SettlementDetailPage(props: Props) {
  const user = await checkCurrentUser();

  const params = await props.params;
  const { settlementPeriod, merchantId } = params;

  // ユーザーの権限チェック（自治体管理者のみ）
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // settlementIdを分割して精算対象開始日と精算対象終了日を取得
  const [settlementPeriodFrom, settlementPeriodTo] =
    settlementPeriod.split("-");

  // データの取得
  const { merchant, paymentPeriodicMerchantSettlement, settlementItems } =
    await listPaymentDailyMerchantSettlements({
      settlementPeriod: {
        from: settlementPeriodFrom,
        to: settlementPeriodTo,
      },
      merchantId,
      loginUserRole: "merchant",
    });

  return (
    <DashboardShell>
      <DashboardHeader
        backTo={`/merchant/${merchantId}/settlement/${settlementPeriod}`}
        heading={`${merchant.name}（${merchant.id}）`}
      />

      {/* 全体 */}
      {/* ヘッダー */}
      <div className="flex items-center justify-between gap-4">
        <PaymentSettlementPeriodDisplay
          period={{
            from: settlementPeriodFrom,
            to: settlementPeriodTo,
          }}
        />

        <div className="ml-auto flex items-center gap-4">
          <InvoiceLinks
            paymentPeriodicMerchantSettlementId={
              paymentPeriodicMerchantSettlement.id
            }
            settlementAmount={
              paymentPeriodicMerchantSettlement.settlementAmount
            }
            activePaymentSettlementType={
              paymentPeriodicMerchantSettlement.settlementType
            }
          />

          <PeriodSettlementCsvDownloadBtn
            data={settlementItems}
            csvDownload={{
              fieldMap,
              downloadFileName: `settlement-merchant-${merchantId}-${settlementPeriod}-${dateFormat(
                DateTime.now().toJSDate(),
                "yyyyMMddHHmmss",
              )}`,
            }}
          />
        </div>
      </div>

      <SettlementAllList data={[paymentPeriodicMerchantSettlement]} />

      {/* 日別精算レポート */}
      <PaymentDailySettlementList data={settlementItems} />
    </DashboardShell>
  );
}

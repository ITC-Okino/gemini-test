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
    field: "chargeFeeConsumptionTax",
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
    field: "chargeCancelFeeConsumptionTax",
    label: "チャージ取消手数料/消費税",
  },
  {
    field: "paymentAmount",
    label: "決済金額",
  },
  {
    field: "paymentFee",
    label: "決済手数料",
  },
  {
    field: "paymentFeeConsumptionTax",
    label: "決済手数料/消費税",
  },
  {
    field: "paymentCancelAmount",
    label: "決済取消金額",
  },
  {
    field: "paymentCancelFee",
    label: "決済取消手数料",
  },
  {
    field: "paymentCancelFeeConsumptionTax",
    label: "決済取消手数料/消費税",
  },
  {
    field: "pointPaymentAmount",
    label: "ポイント決済金額",
  },
  {
    field: "pointPaymentFee",
    label: "ポイント決済手数料",
  },
  {
    field: "pointPaymentCancelAmount",
    label: "ポイント決済取消金額",
  },
  {
    field: "pointPaymentCancelFee",
    label: "ポイント決済取消手数料",
  },
  {
    field: "pointRewardIssueCount",
    label: "ポイント交換商品（表示型）発行件数",
  },
  {
    field: "pointRewardUsageCount",
    label: "ポイント交換商品（表示型）利用件数",
  },
  {
    field: "pointRewardUsageAmount",
    label: "ポイント交換商品（表示型）利用金額",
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
 * 精算詳細画面（加盟店別の日別精算一覧）
 */
export default async function Page(props: Props) {
  // ユーザーの権限チェック（自治体管理者のみ）
  const user = await checkCurrentUser();
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const params = await props.params;
  const { settlementPeriod, merchantId } = params;

  // settlementPeriodを分割して精算対象開始日と精算対象終了日を取得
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
      loginUserRole: "provider",
    });

  return (
    <DashboardShell>
      <DashboardHeader
        backToPrev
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
          {/* 請求書と支払い通知書のリンク */}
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

          {/* 締め精算CSVダウンロードボタン */}
          <PeriodSettlementCsvDownloadBtn
            data={settlementItems}
            csvDownload={{
              fieldMap,
              downloadFileName: `settlement-merchants-${merchantId}-${settlementPeriod}-${dateFormat(
                DateTime.now().toJSDate(),
                "yyyyMMddHHmmss",
              )}`,
            }}
          />
        </div>
      </div>

      {/* 対象期間合計精算 */}
      <SettlementAllList data={[paymentPeriodicMerchantSettlement]} />

      {/* 日別精算一覧 */}
      <PaymentDailySettlementList data={settlementItems} />
    </DashboardShell>
  );
}

import PaymentDailySettlementList from "@/app/_components/settlement/payment-daily-settlement-list";
import { PaymentSettlementPeriodDisplay } from "@/app/_components/settlement/payment-settlement-peripd-display";
import PeriodSettlementCsvDownloadBtn from "@/app/_components/settlement/period-settlement-csv-download-btn";
import SettlementAllList from "@/app/_components/settlement/settlement-all-list";
import { listPaymentDailyMerchantStoreSettlements } from "@/app/_service/settlement/list-payment-daily-merchant-store-settlements";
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
  {
    field: "pointRewardUsageConsumptionTax",
    label: "ポイント交換商品（表示型）利用金額 消費税",
  },
];

type Props = {
  params: Promise<{
    settlementPeriod: string;
    storeId: string;
  }>;
};

/**
 * [概要]
 * 店舗の精算詳細画面
 */
export default async function Page(props: Props) {
  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体管理者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const params = await props.params;
  const { settlementPeriod, storeId } = params;

  // settlementPeriodを分割して精算対象開始日と精算対象終了日を取得
  const [settlementPeriodFrom, settlementPeriodTo] =
    settlementPeriod.split("-");

  // 精算データを取得
  const {
    settlementItems,
    paymentPeriodicMerchantStoreSettlement,
    merchant,
    store,
  } = await listPaymentDailyMerchantStoreSettlements({
    settlementPeriod: {
      from: settlementPeriodFrom,
      to: settlementPeriodTo,
    },
    storeId,
    loginUserRole: "provider",
  });

  return (
    <DashboardShell>
      <DashboardHeader
        backToPrev
        heading={`${merchant.name}(${merchant.id})／${store.name}`}
      />

      {/* ヘッダー */}
      <div className="flex items-center justify-between gap-4">
        <PaymentSettlementPeriodDisplay
          period={{
            from: settlementPeriodFrom,
            to: settlementPeriodTo,
          }}
        />

        <div className="ml-auto">
          <PeriodSettlementCsvDownloadBtn
            data={settlementItems}
            csvDownload={{
              fieldMap,
              downloadFileName: `settlement-stores-${store.id}-${settlementPeriod}-${dateFormat(
                DateTime.now().toJSDate(),
                "yyyyMMddHHmmss",
              )}`,
            }}
          />
        </div>
      </div>

      <SettlementAllList data={[paymentPeriodicMerchantStoreSettlement]} />

      {/* 日別精算レポート */}
      <PaymentDailySettlementList data={settlementItems} />
    </DashboardShell>
  );
}

import PaymentDailySettlementList from "@/app/_components/settlement/payment-daily-settlement-list";
import { PaymentSettlementPeriodDisplay } from "@/app/_components/settlement/payment-settlement-peripd-display";
import PeriodSettlementCsvDownloadBtn from "@/app/_components/settlement/period-settlement-csv-download-btn";
import SettlementAllList from "@/app/_components/settlement/settlement-all-list";
import { listPaymentDailyMerchantStoreSettlements } from "@/app/_service/settlement/list-payment-daily-merchant-store-settlements";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { dateFormat } from "@/core/lib/date";
import { DateTime } from "@/core/lib/date";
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
    merchantId: string;
    settlementPeriod: string;
    storeId: string;
  }>;
};

/**
 * [概要]
 * 加盟店の精算詳細画面
 */
export default async function Page(props: Props) {
  const params = await props.params;
  const { merchantId, settlementPeriod, storeId } = params;

  // ユーザーの権限チェック
  const user = await checkCurrentUser();
  checkUserAccess("merchant", {
    role: "ADMIN",
    user,
    merchantId,
  });

  // settlementPeriodを分割して精算対象開始日と精算対象終了日を取得
  const [settlementPeriodFrom, settlementPeriodTo] =
    settlementPeriod.split("-");

  const {
    merchant,
    store,
    paymentPeriodicMerchantStoreSettlement,
    settlementItems,
  } = await listPaymentDailyMerchantStoreSettlements({
    settlementPeriod: {
      from: settlementPeriodFrom,
      to: settlementPeriodTo,
    },
    storeId,
    merchantId,
    loginUserRole: "merchant",
  });

  return (
    <DashboardShell>
      <DashboardHeader
        backToPrev
        heading={`${merchant.name}（${merchant.id}）／ ${store.name}`}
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

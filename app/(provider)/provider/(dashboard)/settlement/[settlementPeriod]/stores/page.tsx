import PaymentPeriodSettlementsByStoreList from "@/app/_components/settlement/payment-period-settlements-by-store-list";
import { PaymentSettlementPeriodDisplay } from "@/app/_components/settlement/payment-settlement-peripd-display";
import PeriodSettlementCsvDownloadBtn from "@/app/_components/settlement/period-settlement-csv-download-btn";
import { listPaymentPeriodMerchantStoreSettlements } from "@/app/_service/settlement/list-payment-period-merchant-store-settlements";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime, dateFormat } from "@/core/lib/date";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import SettlementTab from "../_components/settlement-tab";

const fieldMap = [
  {
    field: "merchant.id",
    label: "加盟店ID",
  },
  {
    field: "merchant.name",
    label: "加盟店名",
  },
  {
    field: "merchantStore.name",
    label: "店舗名",
  },
];

type Props = {
  params: Promise<{
    settlementPeriod: string;
  }>;
  searchParams: Promise<{
    search?: string;
  }>;
};

/**
 * [概要]
 * 精算詳細画面（店舗別タブ）
 */
export default async function Page(props: Props) {
  const user = await checkCurrentUser();
  // ユーザーの権限チェック（自治体管理者のみ）
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const params = await props.params;
  const { settlementPeriod } = params;
  const searchParams = await props.searchParams;

  // settlementPeriodを分割して精算対象開始日と精算対象終了日を取得
  const [settlementPeriodFrom, settlementPeriodTo] =
    settlementPeriod.split("-");

  // データの取得
  const settlement = await listPaymentPeriodMerchantStoreSettlements({
    from: settlementPeriodFrom,
    to: settlementPeriodTo,
    filter: {
      search: searchParams.search,
    },
  });

  // 精算データをCSVダウンロードデータの取得
  const fetchCSVData = async () => {
    "use server";
    return await listPaymentPeriodMerchantStoreSettlements({
      from: settlementPeriodFrom,
      to: settlementPeriodTo,
    });
  };

  return (
    <DashboardShell>
      <DashboardHeader backToPrev heading={"精算詳細"} />

      <SettlementTab settlementPeriod={settlementPeriod} />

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
            csvDownload={{
              fieldMap,
              downloadFileName: `settlement-stores-${settlementPeriod}-${dateFormat(
                DateTime.now().toJSDate(),
                "yyyyMMddHHmmss",
              )}`,
            }}
            fetchData={fetchCSVData}
          />
        </div>
      </div>

      <PaymentPeriodSettlementsByStoreList
        settlementPeriod={settlementPeriod}
        settlement={settlement}
      />
    </DashboardShell>
  );
}

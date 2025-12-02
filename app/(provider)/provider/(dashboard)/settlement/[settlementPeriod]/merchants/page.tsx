import PaymentPeriodSettlementsByMerchantList from "@/app/_components/settlement/payment-period-settlements-by-merchant-list";
import { PaymentSettlementPeriodDisplay } from "@/app/_components/settlement/payment-settlement-peripd-display";
import PeriodSettlementCsvDownloadBtn from "@/app/_components/settlement/period-settlement-csv-download-btn";
import { SettlementAlert } from "@/app/_components/settlement/settlememt-aleart";
import { listPaymentPeriodMerchantSettlements } from "@/app/_service/settlement/list-payment-period-merchant-settlements";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { DateTime, dateFormat } from "@/core/lib/date";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import FBDownloadBtn from "../_components/fb-download-btn";
import SettlementTab from "../_components/settlement-tab";

const fieldMap = [
  {
    field: "merchantId",
    label: "加盟店ID",
  },
  {
    field: "merchantName",
    label: "加盟店名",
  },
  {
    field: "settlementType",
    label: "精算区分",
  },
  {
    field: "settlementAmount",
    label: "精算金額",
  },
];

type Props = {
  params: Promise<{
    settlementPeriod: string;
  }>;
  searchParams: Promise<{
    search: string;
  }>;
};

/**
 * [概要]
 * 精算詳細画面（加盟店別タブ）
 */
export default async function Page(props: Props) {
  // ユーザーの権限チェック（自治体管理者のみ）
  const user = await checkCurrentUser();
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const params = await props.params;
  const { settlementPeriod } = params;

  const searchParams = await props.searchParams;
  const { search } = searchParams;

  // settlementPeriodを分割して精算対象開始日と精算対象終了日を取得
  const [settlementPeriodFrom, settlementPeriodTo] =
    settlementPeriod.split("-");

  // データの取得
  const { settlements, isLatestPeriodSettlement } =
    await listPaymentPeriodMerchantSettlements({
      from: settlementPeriodFrom,
      to: settlementPeriodTo,
      filter: {
        search,
      },
    });

  // 精算データ再作成のデータがあるか（全件取得であるため Backend で算出）
  const hasReCreateData = settlements.some(
    (settlement) => settlement.status === "PROCESSING",
  );

  // 精算データ作成失敗のデータがあるか（全件取得であるため Backend で算出）
  const hasFailedData = settlements.some(
    (settlement) => settlement.status === "FAILED",
  );

  // 精算データの変更を許可するか（再作成・手動精算フラグの更新など）（ADMIN権限）
  const canMutateSettlement = checkUserAccess("provider", {
    role: "ADMIN",
    user,
    returnType: "boolean",
  });

  // CSVダウンロード用の精算データ取得
  async function fetchPaymentPeriodMerchantSettlements() {
    "use server";
    const { settlements } = await listPaymentPeriodMerchantSettlements({
      from: settlementPeriodFrom,
      to: settlementPeriodTo,
    });
    return settlements;
  }

  return (
    <DashboardShell>
      <DashboardHeader backToPrev heading={"精算詳細"} />

      <SettlementTab settlementPeriod={settlementPeriod} />

      {/* 作成中アラート */}
      {hasReCreateData && <SettlementAlert type="processing" />}

      {/* 作成失敗アラート */}
      {hasFailedData && <SettlementAlert type="failed" />}

      {/* ヘッダー */}
      <div className="flex items-center justify-between gap-4">
        <PaymentSettlementPeriodDisplay
          period={{
            from: settlementPeriodFrom,
            to: settlementPeriodTo,
          }}
        />

        <div className="ml-auto flex flex-row gap-4">
          <FBDownloadBtn
            period={{
              from: settlementPeriodFrom,
              to: settlementPeriodTo,
            }}
          />

          <PeriodSettlementCsvDownloadBtn
            csvDownload={{
              fieldMap,
              downloadFileName: `settlement-merchants-${settlementPeriod}-${dateFormat(
                DateTime.now().toJSDate(),
                "yyyyMMddHHmmss",
              )}`,
            }}
            fetchData={fetchPaymentPeriodMerchantSettlements}
          />
        </div>
      </div>

      <PaymentPeriodSettlementsByMerchantList
        settlements={settlements}
        isLatestPeriodSettlement={isLatestPeriodSettlement}
        settlementPeriod={settlementPeriod}
        settlementPeriodicDate={{
          from: settlementPeriodFrom,
          to: settlementPeriodTo,
        }}
        canReCreateSettlement={canMutateSettlement}
        canUpdateManualSettlement={canMutateSettlement}
      />
    </DashboardShell>
  );
}

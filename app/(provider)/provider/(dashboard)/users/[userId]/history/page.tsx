import {
  type FilterType,
  listPaymentHistories,
} from "@/app/_service/payment/history/list-payment-histories";
import { listPointHistories } from "@/app/_service/payment/history/list-point-histories";
import { DashboardHeader } from "@/core/components/header";
import { DashboardShell } from "@/core/components/shell";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { toArray } from "@/core/lib/utils";
import type { PageSizeEnum } from "@/core/types/data-table";
import {
  type PaymentTransactionVolumeType,
  PaymentTransactionVolumeTypeEnum,
  type PaymentType,
} from "@/db/enum";
import { getUserAccount } from "../../../_service/get-user-account";
import UserTab from "../_components/user-tab";
import UserBalanceCards from "./_components/user-balance-cards";
import UserPaymentPointHistory from "./_components/user-payment-point-history";
import UserPaymentValueHistory from "./_components/user-payment-value-history";
import { getUserAccountCardWithBalance } from "./_service/get-user-account-card-with-balance";

type Props = {
  params: Promise<{
    userId: string;
  }>;
  searchParams: Promise<{
    search?: string;
    // 地域Pay残高またはポイント残高の切り替え
    volumeType?: string; // "VALUE" or "POINT"
    type?: FilterType | FilterType[];
    page?: string;
    pageSize?: string;
  }>;
};

/**
 * [概要]
 * 利用者の地域Pay利用履歴ページ
 */
export default async function UserHistoryPage(props: Props) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const volumeType = (searchParams.volumeType ??
    PaymentTransactionVolumeTypeEnum.VALUE) as PaymentTransactionVolumeType;

  const user = await checkCurrentUser();

  // ユーザーの権限チェック（自治体メンバー以上のみ
  checkUserAccess("provider", {
    role: "MEMBER",
    user,
  });

  const userAccount = await getUserAccount({
    userAccountId: params.userId,
  });

  // 利用者アカウントに紐づく地域Payの取引履歴を取得（地域Payの場合）
  const payments =
    volumeType === PaymentTransactionVolumeTypeEnum.VALUE
      ? await listPaymentHistories({
          filter: {
            search: searchParams.search,
            type: toArray(searchParams.type),
          },
          userAccountId: params.userId,
          page: Number(searchParams.page ?? 0),
          pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
        })
      : {
          payments: [],
          count: 0,
        };

  // 利用者アカウントに紐ずくポイント取引履歴を取得（ポイントの場合）
  const points =
    volumeType === "POINT"
      ? await listPointHistories({
          filter: {
            search: searchParams.search,
            type: Array.isArray(searchParams.type)
              ? (searchParams.type as PaymentType[])
              : searchParams.type
                ? [searchParams.type as PaymentType]
                : undefined,
          },
          userAccountId: params.userId,
          page: Number(searchParams.page ?? 0),
          pageSize: Number(searchParams.pageSize ?? 10) as PageSizeEnum,
        })
      : {
          payments: [],
          count: 0,
        };

  // 利用者アカウントに紐づくカードデータを取得
  const userAccountCardInfo = await getUserAccountCardWithBalance({
    userAccountId: params.userId,
    user,
  });

  return (
    <DashboardShell>
      <DashboardHeader
        backToPrev={true}
        heading={`ユーザー管理／${userAccount.name}`}
      />
      {/* 操作タブ切り替え */}
      <UserTab tab="history" userId={params.userId} />
      {/* カード情報表示 */}
      <UserBalanceCards
        volumeType={volumeType}
        valueBalance={{
          volume: userAccountCardInfo.balance.result.valueBalance ?? 0,
          expiredAt: userAccountCardInfo.balance.expired?.valueExpire ?? "",
        }}
        pointBalance={{
          volume: userAccountCardInfo.balance.result.pointBalance ?? 0,
          expiredAt: userAccountCardInfo.balance.expired?.pointExpire ?? "",
        }}
      />
      {/* 取引履歴 */}
      {volumeType === "VALUE" ? (
        <UserPaymentValueHistory result={payments} />
      ) : (
        <UserPaymentPointHistory result={points} />
      )}
    </DashboardShell>
  );
}

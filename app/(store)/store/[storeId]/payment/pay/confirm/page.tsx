import { checkStoreUserAccess } from "@/app/(store)/store/(auth)/_services/get-store-user-access";
import { Card } from "@/core/components/ui/card";
import { formatCardVolume } from "@/core/lib/coupon-system/utils/format-balance";
import { redirect } from "next/navigation";
import { PaymentCPMConfirmHeader } from "../../_components/payment-cpm-confirm-header";
import { getActivePaymentOrderWithRedirect } from "../../_service/get-active-payment-order-with-redirect";
import { getMerchantByStoreId } from "../../_service/get-merchant-by-store-id";
import { PaymentCPMConfirmButtons } from "./_components/payment-cpm-confirm-buttons";

type Props = {
  params: Promise<{
    storeId: string;
  }>;
  searchParams: Promise<{
    volume?: string;
    cardToken?: string;
  }>;
};

/**
 * [概要]
 * 決済内容の確認画面を表示する
 *
 * [補足]
 * - 決済金額と加盟店情報を表示
 * - 決済を実行または中止することができる
 */
export default async function Page(props: Props) {
  const [{ storeId }, { volume: rawVolume, cardToken }] = await Promise.all([
    props.params,
    props.searchParams,
  ]);

  // 支払い金額もしくはトークンがない場合はリダイレクト
  const volume = Number(rawVolume);
  if (Number.isNaN(volume) || !volume || !cardToken) {
    return redirect(`/store/${storeId}/payment/pay/inactive`);
  }

  // 有効な決済情報かとうかをチェック（有効でない場合はリダイレクト）
  await getActivePaymentOrderWithRedirect({
    type: "pay",
    storeId,
    cardToken,
  });

  // 店舗アカウントを取得
  const [user, merchant] = await Promise.all([
    checkStoreUserAccess(storeId),
    getMerchantByStoreId(storeId),
  ]);

  return (
    <div className="flex flex-grow flex-col">
      <PaymentCPMConfirmHeader
        title="決済内容確認"
        dialogTitle="決済を中止しますか？"
        dialogDescription="決済内容を破棄してホームに戻ります。よろしいですか？"
        cancelRedirectPath={`/store/${storeId}`}
      />

      <div className="flex flex-grow flex-col gap-6 p-3">
        <Card className="flex flex-col gap-6 p-6">
          <h2 className="text-center font-bold text-base">
            決済内容をご確認ください
          </h2>

          <div className="flex flex-col gap-2 text-sm">
            <dl className="flex items-center justify-between gap-2">
              <dt className="flex-shrink-0">加盟店</dt>
              <dd>{merchant.name}</dd>
            </dl>
            <dl className="flex items-center justify-between gap-2">
              <dt className="flex-shrink-0">店舗名</dt>
              <dd>{user.store.name}</dd>
            </dl>
          </div>

          <div className="h-[1px] w-full bg-border" />

          <div className="flex flex-col gap-2 text-sm">
            <dl className="flex items-center justify-between gap-2 font-semibold">
              <dt className="flex-shrink-0">売上</dt>
              <dd>{formatCardVolume({ volume })}円</dd>
            </dl>
          </div>

          <div className="h-[1px] w-full bg-border" />

          <div className="flex flex-col gap-2 text-sm">
            <dl className="flex items-center justify-between gap-2">
              <dt className="flex-shrink-0">決済金額</dt>
              <dd className="font-semibold">
                <span className="mr-1 text-3xl">
                  {formatCardVolume({ volume })}
                </span>
                <span>円</span>
              </dd>
            </dl>
          </div>
        </Card>

        {/* 決済を実行するボタン */}
        <PaymentCPMConfirmButtons
          storeId={storeId}
          volume={volume}
          cardToken={cardToken}
        />
      </div>
    </div>
  );
}

import Subheader from "@/app/(user)/_components/subheader";
import { DashboardShell } from "@/core/components/shell";
import { StoreSelectorWrapper } from "./_components/store-selector-wrapper";
import { listStoresByPaymentOrderId } from "./_service/list-stores-by-payment-order-id";

type Props = {
  params: Promise<{
    paymentOrderId: string;
  }>;
};

/**
 * 利用店舗選択（ポイント交換商品が使えるお店）ページ
 */
export default async function Page(props: Props) {
  const { paymentOrderId } = await props.params;

  // 決済IDから利用店舗一覧を取得
  const stores = await listStoresByPaymentOrderId({ paymentOrderId });

  return (
    <DashboardShell className="flex flex-grow flex-col items-stretch gap-3 bg-background">
      <Subheader title="利用店舗選択" backButton />

      <div className="px-4 py-3 font-bold">利用する店舗を選択してください</div>

      <div className="flex flex-col gap-2 px-4">
        <StoreSelectorWrapper paymentOrderId={paymentOrderId} stores={stores} />
      </div>
    </DashboardShell>
  );
}

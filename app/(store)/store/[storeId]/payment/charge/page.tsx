import { checkStoreUserAccess } from "../../../(auth)/_services/get-store-user-access";
import Subheader from "../../../_components/sub-header";
import { PaymentCPMForm } from "../_components/payment-cpm-form";

type Props = {
  params: Promise<{
    storeId: string;
  }>;
};

/**
 * [概要]
 * 支払い結果を表示する
 */
export default async function Page(props: Props) {
  const { storeId } = await props.params;

  await checkStoreUserAccess(storeId);

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="チャージ金額入力" backButton />

      <div className="flex flex-grow flex-col gap-4 bg-background px-6 py-4">
        <PaymentCPMForm
          storeId={storeId}
          label="チャージ金額を入力"
          scanPath="/charge/scan"
          volumePresets={[1000, 5000, 10000]}
        />
      </div>
    </div>
  );
}

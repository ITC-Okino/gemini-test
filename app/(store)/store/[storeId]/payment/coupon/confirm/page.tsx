import Subheader from "@/app/(store)/store/_components/sub-header";

import { siteConfig } from "@/app/_config/site-config";
import { Alert, AlertTitle } from "@/core/components/ui/alert";
import { buttonVariants } from "@/core/components/ui/button";
import { dateFormat } from "@/core/lib/date";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PaymentCouponConfirmButtons } from "./_components/payment-coupon-confirm-buttons";
import { getPointRewardByPaymentOrderId } from "./_service/get-point-reward-by-payment-order-id";
import { getPointRewardIssuer } from "./utils/get-point-reward-issuer";

type Props = {
  params: Promise<{
    storeId: string;
  }>;
  searchParams: Promise<{
    paymentOrderId: string | undefined;
  }>;
};

function ErrorPage({
  errorMessage,
  storeId,
}: { errorMessage: string; storeId: string }) {
  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="クーポン" backButton />

      <div className="flex flex-grow flex-col items-center gap-3 bg-background px-4">
        <div className="py-6">
          <Alert variant="destructive" className="[&>svg~*]:pl-10">
            <AlertCircle className="size-6" />
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        </div>

        <Link
          className={buttonVariants({
            variant: "secondary",
            size: "lg",
            className: "w-full",
          })}
          href={`/store/${storeId}`}
          prefetch={true}
        >
          ホームへ戻る
        </Link>
      </div>
    </div>
  );
}

const defaultErrorMessage =
  "お客さまがご提示のクーポンは、この店舗ではご利用いただけません。";

/**
 * [概要]
 * クーポンを利用済みにする
 */
export default async function Page(props: Props) {
  const [{ storeId }, { paymentOrderId }] = await Promise.all([
    props.params,
    props.searchParams,
  ]);

  if (siteConfig.couponMode !== "qr") {
    return notFound();
  }

  if (!paymentOrderId) {
    return <ErrorPage errorMessage={defaultErrorMessage} storeId={storeId} />;
  }

  const result = await getPointRewardByPaymentOrderId({
    paymentOrderId,
    storeId,
  });

  if (!result.ok || !result.data) {
    return (
      <ErrorPage
        errorMessage={result.error ?? defaultErrorMessage}
        storeId={storeId}
      />
    );
  }

  const { data } = result;

  const issuer = getPointRewardIssuer({
    isCreatedMerchant: !!data.pointReward.createdByMerchantId,
    merchantName: data.pointReward.merchant?.name,
    providerDivisionName: data.pointReward.providerDivision?.name,
  });

  return data ? (
    <div className="flex flex-grow flex-col">
      <Subheader title="クーポン" backButton />

      <div className="flex flex-grow flex-col justify-between bg-background py-3">
        <div className="space-y-4 p-4">
          <div className="space-y-1">
            <div className="text-muted-foreground text-sm">{issuer}</div>
            <div className="font-bold">{data.pointReward.name}</div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span>利用期限</span>
            <span>
              {data.pointReward.validUntil
                ? dateFormat(data.pointReward.validUntil, "yyyy年M月d日")
                : "利用期限なし"}
            </span>
          </div>
        </div>

        <div className="space-y-4 p-4">
          {data.pointReward.description && (
            <div className="border-t pt-4 text-sm">
              {data.pointReward.description}
            </div>
          )}

          {data.pointReward.notice && (
            <div className="text-muted-foreground text-xs">
              {data.pointReward.notice}
            </div>
          )}
        </div>

        <div className="mt-auto p-4">
          <PaymentCouponConfirmButtons
            paymentId={data.id}
            paymentOrderId={paymentOrderId}
            storeId={storeId}
            userId={data.userAccountId}
          />
        </div>
      </div>
    </div>
  ) : null;
}

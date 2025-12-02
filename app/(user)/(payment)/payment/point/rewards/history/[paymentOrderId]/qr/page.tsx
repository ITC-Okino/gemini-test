import Subheader from "@/app/(user)/_components/subheader";
import { siteConfig } from "@/app/_config/site-config";
import { buttonVariants } from "@/core/components/ui/button";
import { Card } from "@/core/components/ui/card";
import { generateQrCode } from "@/core/lib/utils/qrcode";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { checkStoreAndMerchantValidityAction } from "../_service/check-store-and-merchant-validity-action";

type Props = {
  params: Promise<{
    paymentOrderId: string;
  }>;
};

/**
 * [概要]
 * ポイント交換履歴ページ
 *
 * [注意]
 * - クーポン適応ボタンは、商品履歴種別がクーポンの場合のみに表示
 */
export default async function Page(props: Props) {
  // クーポンモードがQRでない場合はエラー
  if (siteConfig.couponMode !== "qr") {
    return notFound();
  }

  const { paymentOrderId } = await props.params;

  // 店舗または加盟店が無効であるかをチェックし、無効であればエラー画面にリダイレクトする
  const result = await checkStoreAndMerchantValidityAction(paymentOrderId);
  if (!result.ok || !result.isValid) {
    return redirect(`/payment/point/rewards/history/${paymentOrderId}/error`);
  }

  // QRコードを生成
  const qrCode = await generateQrCode(paymentOrderId);

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="クーポン" cancelButton="/home" />

      <div className="flex flex-grow flex-col p-3 pb-6">
        <Card className="flex flex-col items-center justify-center">
          <div className="flex flex-col items-center gap-5 p-6">
            <Image
              alt={siteConfig.name}
              src="/images/logo.svg"
              height={24}
              width={57}
              className="h-6 w-auto"
            />
            <div className="font-bold text-sm">
              店舗のレジでQRコードをご提示ください
            </div>
          </div>
          <div className="flex w-full flex-col items-center border-t p-6">
            <div className="w-32 font-bold text-sm">
              {qrCode && <img src={qrCode} alt="QR Code" />}
            </div>
          </div>
        </Card>

        <Link
          href={`/payment/point/rewards/history/${paymentOrderId}`}
          className={buttonVariants({
            variant: "outline",
            className: "!bg-background !text-accent-foreground mt-auto",
            size: "lg",
          })}
        >
          閉じる
        </Link>
      </div>
    </div>
  );
}

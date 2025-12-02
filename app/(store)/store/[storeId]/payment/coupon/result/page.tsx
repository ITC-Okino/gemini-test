import Subheader from "@/app/(store)/store/_components/sub-header";
import { siteConfig } from "@/app/_config/site-config";
import { buttonVariants } from "@/core/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";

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

  if (siteConfig.couponMode !== "qr") {
    return notFound();
  }

  return (
    <div className="flex flex-grow flex-col">
      <Subheader title="クーポン" />
      <div className="flex flex-grow flex-col gap-3 bg-background px-4">
        <div className="py-4 font-bold">
          <p>お客さまがご提示のクーポンが「利用済み」になりました。</p>
          <p>決済金額にクーポンを適用してください。</p>
        </div>

        <div className="flex flex-col gap-6">
          <Link
            href={`/store/${storeId}`}
            className={buttonVariants({
              size: "lg",
            })}
          >
            ホームへ戻る
          </Link>

          {/* 地域通貨を使わない自治体では「続けて決済する」ボタンを非表示 */}
          {siteConfig.operationMode !== "point" && (
            <Link
              href={`/store/${storeId}/payment/pay`}
              className={buttonVariants({
                variant: "secondary",
                size: "lg",
              })}
            >
              続けて決済する
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

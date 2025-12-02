import LinkExpiredErrorShell from "@/app/(error)/error/_components/link-expired-error-shell";
import { OdakyuOneRequiredAlert } from "@/app/(user)/(payment)/payment/point/_components/odakyu-one-required-alert";
import Subheader from "@/app/(user)/_components/subheader";
import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { generateOdakyuOneOPGiftRegistrationUrl } from "@/app/_config/op-gift/config.server";
import { siteConfig } from "@/app/_config/site-config";
import { isOdakyuOneConnected } from "@/app/_service/oidc/odakyu-one/is-odakyu-one-connected";
import { buttonVariants } from "@/core/components/ui/button";
import { Button } from "@/core/components/ui/button";
import { DateTime, dateFormat } from "@/core/lib/date";
import { isOdakyuOneOPGiftEnabled } from "@/core/lib/utils/process";
import { AlertCircle, ExternalLink, Ticket } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOPGiftByPaymentOrderId } from "./_service/get-op-gift-by-payment-order-id";

export default async function Page({
  params,
}: {
  params: Promise<{ paymentOrderId: string }>;
}) {
  // OPギフト機能が有効でない場合は404を返す
  if (!isOdakyuOneOPGiftEnabled) {
    notFound();
  }

  const { paymentOrderId } = await params;
  const viewState = await getViewState(paymentOrderId);

  return (
    <>
      {viewState.type !== "NOT_FOUND" ? (
        <div className="flex min-h-screen flex-col bg-background">
          <Subheader title="OPギフト交換" />

          {viewState.type === "EXCHANGE" ? (
            <ExchangeContent
              externalUrl={viewState.externalUrl}
              isOdakyuOneConnected={viewState.isOdakyuOneConnected}
            />
          ) : viewState.type === "EXPIRED" ? (
            <ExpiredContent expiresAt={viewState.expiresAt} />
          ) : null}
        </div>
      ) : (
        <LinkExpiredErrorShell />
      )}
    </>
  );
}

/**
 * ページの表示状態を判定
 */
type ViewState =
  | { type: "EXPIRED"; expiresAt: Date }
  | {
      type: "EXCHANGE";
      externalUrl: string;
      isOdakyuOneConnected: boolean;
    }
  | { type: "NOT_FOUND" };

async function getViewState(paymentOrderId: string): Promise<ViewState> {
  const opGift = await getOPGiftByPaymentOrderId(paymentOrderId);
  if (!opGift) {
    return { type: "NOT_FOUND" };
  }

  // 有効期限チェック
  const now = DateTime.now();
  const isExpired = now.toJSDate().getTime() > opGift.expiresAt.getTime();
  if (isExpired) {
    return { type: "EXPIRED", expiresAt: opGift.expiresAt };
  }

  // 小田急ONE連携チェック
  const user = await checkUserWithAccount();
  const isConnected = await isOdakyuOneConnected({ user });

  // OPギフト登録用URL生成
  const registrationUrl = generateOdakyuOneOPGiftRegistrationUrl(
    opGift.giftCode,
  );

  return {
    type: "EXCHANGE",
    externalUrl: registrationUrl,
    isOdakyuOneConnected: isConnected,
  };
}

/**
 * 通常コンテンツ（外部リンクボタン表示）
 */
function ExchangeContent({
  externalUrl,
  isOdakyuOneConnected,
}: {
  externalUrl: string;
  isOdakyuOneConnected: boolean;
}) {
  return (
    <>
      <div className="flex flex-col gap-6 p-6">
        <div className="flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-3">
            <Ticket className="size-16 text-border" strokeWidth={1.5} />
            <h1 className="text-center font-bold text-lg">
              OPギフトページに遷移します
            </h1>
          </div>
          <p className="text-center font-medium text-base">
            小田急ONEにログインのうえ、遷移先でOPギフトコードを登録してください。
          </p>
        </div>
      </div>

      <div className="p-3 pb-6">
        {isOdakyuOneConnected ? (
          <Button asChild className="w-full" size="lg">
            <a href={externalUrl} target="_blank" rel="noopener noreferrer">
              OPギフトページへ
              <ExternalLink className="ml-2 size-4" />
            </a>
          </Button>
        ) : (
          <Link href="/account">
            <OdakyuOneRequiredAlert />
          </Link>
        )}
      </div>
    </>
  );
}

/**
 * 有効期限切れコンテンツ
 */
function ExpiredContent({ expiresAt }: { expiresAt: Date }) {
  return (
    <>
      <div className="flex flex-col gap-6 p-6">
        <div className="flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-3">
            <AlertCircle className="size-16 text-border" strokeWidth={1.5} />
            <h1 className="text-center font-bold text-lg">
              交換期限が過ぎたため
              <br />
              ご利用いただけません
            </h1>
          </div>
          <p className="text-center font-medium text-base">
            このOPギフトは、交換有効期限を過ぎたためご利用いただけません。（交換有効期限：
            {dateFormat(expiresAt, "yyyy年M月d日 HH時mm分")}まで）
          </p>
          <div className="flex w-full flex-col items-center gap-3 rounded-xl bg-slate-100 p-6">
            <p className="text-center text-sm">
              ご不明な点はこちらから
              <br />
              お問い合わせください
            </p>
            <Button variant="ghost" asChild>
              <a
                href={siteConfig.provider.contactUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                お問い合わせはこちら
                <ExternalLink className="ml-2 size-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>

      <div className="p-3 pb-6">
        <Link
          href="/"
          className={buttonVariants({ size: "lg", className: "w-full" })}
        >
          {siteConfig.name}TOPへ
        </Link>
      </div>
    </>
  );
}

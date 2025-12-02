"use client";

import Barcode from "@/core/components/barcode";
import ErrorAlert from "@/core/components/error-alert";
import QRcode from "@/core/components/qrcode";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { Card } from "@/core/components/ui/card";
import { Skeleton } from "@/core/components/ui/skeleton";
import { useTimer } from "@/core/lib/hooks/use-timer";
import { cn } from "@/core/lib/utils";
import { Loader2, RotateCw } from "lucide-react";
import React from "react";
import { createPaymentOrderTokenAction } from "../_service/create-payment-order-token-action";

/**
 * [概要]
 * バーコード・QRコードの表示
 *
 * [詳細]
 * - バーコードの表示
 * - バーコードの更新
 *
 * [補足]
 * -
 */
export default function PaymentCpmCardsToken(props: {
  paymentOrderId: string;
  cardNo: string;
  shouldUsePoint?: boolean;
  headerText?: string;
}) {
  // タイマーの残り時間
  // 更新用カウンター
  const { countTime, reset } = useTimer({ time: 300 });
  const [token, setToken] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<boolean>(false);
  const initialRef = React.useRef<boolean>(false);

  // ワンタイムトークン生成処理
  async function generateNewToken() {
    setLoading(true);
    setError(false);
    // ワンタイムトークンを取得する。
    const result = await createPaymentOrderTokenAction({
      paymentOrderId: props.paymentOrderId,
      shouldUsePoint: props.shouldUsePoint,
    });
    if (result.ok === true) {
      setToken(result.data.cardToken);
    } else {
      setError(true);
    }
    reset();
    setLoading(false);
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  React.useEffect(() => {
    // 初回レンダリング時にワンタイムトークンを取得する。
    // initialRefを使用して、二重起動を抑止
    if (initialRef.current === false) {
      initialRef.current = true;
      generateNewToken();
    }
  }, []);

  return (
    <Card className={cn("flex flex-col gap-2 p-6")}>
      {props.headerText ? (
        <div className="text-center text-foreground text-sm">
          <h3 className="mb-6 whitespace-pre-wrap font-bold text-base">
            {props.headerText}
          </h3>
          <div className="-mx-6 h-px bg-border" />
        </div>
      ) : null}
      {/* バーコード表示部 */}
      <Barcode
        type={"CODE128"}
        value={props.cardNo}
        shouldShowValue={true}
        lineHeight={48}
      />
      {error ? (
        <ErrorAlert
          description="バーコードを表示できません。"
          title="システムエラー"
        />
      ) : loading ? (
        <div className="flex h-[200px] flex-col items-center gap-2">
          <Skeleton className="h-40 w-40" />
          <Skeleton className="mt-2 h-4 w-12" />
        </div>
      ) : countTime === 0 ? (
        // タイマー終了時
        <>
          <div className="flex w-full flex-col p-4">
            <div className="flex py-5">
              <RefreshTokenButton
                loading={loading}
                paymentOrderId={props.paymentOrderId}
                type="button"
                onClick={generateNewToken}
              />
            </div>
          </div>
          <div className="mt-4 py-2">
            <p className="text-center text-muted-foreground text-sm">
              バーコードの表示有効時間が切れました
              <br />
              更新して再表示してください
            </p>
          </div>
        </>
      ) : token ? (
        <>
          <div className="p-4">
            <QRcode value={token} />
          </div>
          <div className="flex items-center justify-center gap-2">
            {/* xx:xxの表示 */}
            <div className="ml-4 flex justify-end text-sm">
              {Math.floor(countTime / 60)
                .toString()
                .padStart(2, "0")}
              :
              {Math.floor(countTime % 60)
                .toString()
                .padStart(2, "0")}
            </div>
            <div className="flex">
              <RefreshTokenButton
                loading={loading}
                paymentOrderId={props.paymentOrderId}
                type="icon"
                onClick={generateNewToken}
              />
            </div>
          </div>
        </>
      ) : null}
    </Card>
  );
}

/**
 * ワイタイムトークン更新ボタン
 */
function RefreshTokenButton(props: {
  paymentOrderId: string;
  type: "icon" | "button";
  loading: boolean;
  onClick: () => void;
}) {
  return props.type === "icon" ? (
    <Button
      disabled={props.loading}
      size="icon"
      variant="ghost"
      onClick={props.onClick}
    >
      {props.loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <RotateCw className="size-4" />
      )}
    </Button>
  ) : (
    <Button
      className="w-full"
      disabled={props.loading}
      size="lg"
      variant="outline"
      onClick={props.onClick}
    >
      <ButtonLoader loading={props.loading} />
      バーコード更新
    </Button>
  );
}

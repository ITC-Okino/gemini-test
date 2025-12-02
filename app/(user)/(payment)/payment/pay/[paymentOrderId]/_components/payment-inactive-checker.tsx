"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { DateTime } from "@/core/lib/date";

type Props = {
  paymentOrderCreatedAt: Date;
};

/**
 * PaymentOrder が現在時刻から30分以上経過している場合に無効とする
 */
export default function PaymentInactiveChecker({
  paymentOrderCreatedAt,
}: Props) {
  const router = useRouter();
  const expirationMinutes = 30;

  useEffect(() => {
    // 作成時刻からの経過時間をミリ秒で直接計算
    const elapsedMs =
      DateTime.now().toMillis() -
      DateTime.fromJSDate(paymentOrderCreatedAt).toMillis();
    const remainingTime = expirationMinutes * 60 * 1000 - elapsedMs;

    // 期限切れチェック
    if (remainingTime <= 0) {
      router.replace("/payment/pay/inactive");
      return;
    }

    // 30分経過時点で無効化画面へ遷移するタイマーをセット
    const timer = setTimeout(() => {
      router.replace("/payment/pay/inactive");
    }, remainingTime);

    return () => clearTimeout(timer);
  }, [paymentOrderCreatedAt, router]);

  // なにも表示しない
  return null;
}

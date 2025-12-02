"use client";

import { siteConfig } from "@/app/_config/site-config";
import { Button, buttonVariants } from "@/core/components/ui/button";
import { Card } from "@/core/components/ui/card";
import { cn } from "@/core/lib/utils";
import { JapaneseYen, PlusCircle, RotateCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStartPayment } from "../../../_components/use-start-payment";

type Props = {
  value: string;
  isCancelScheduled: boolean;
};

/**
 * 決済残高表示カードの金額部分。
 */
export default function PaymentUserBalanceCardValue({
  value,
  isCancelScheduled,
}: Props) {
  const router = useRouter();
  const { startPayment, isStartingPayment } = useStartPayment();

  return (
    <Card className="flex flex-col justify-between overflow-hidden rounded-xl">
      <div className="flex flex-col bg-primary px-6 py-4 text-primary-foreground">
        <div className="mb-1 flex w-full justify-between">
          <span className="text-sm">{siteConfig.name}残高</span>
        </div>

        <div className={`"mt-2" flex w-full justify-between gap-1`}>
          {/* 残高 */}
          <span className="block flex-shrink-0 font-bold text-3xl">
            <span>{value}</span>
            <span className="pl-1 font-normal text-base">円</span>
          </span>

          {/** リフレッシュボタン */}
          <Button
            className="h-7 w-7 rounded-full"
            variant="ghost"
            size="icon"
            onClick={() => router.refresh()}
          >
            {<RotateCw />}
          </Button>
        </div>
      </div>

      <div className="flex gap-2 bg-background px-6 py-4">
        <Link
          href="/payment/charge/select"
          className={cn(
            buttonVariants({
              className: "flex w-full gap-2 text-center",
              variant: "secondary",
            }),
            {
              "pointer-events-none rounded-md bg-secondary opacity-50":
                isCancelScheduled,
            },
          )}
          prefetch={false}
          aria-disabled={isCancelScheduled}
        >
          <PlusCircle className="size-4 flex-shrink-0" />
          <span className="w-full">チャージ</span>
        </Link>

        <Button
          className="flex w-full gap-2"
          variant="secondary"
          disabled={isStartingPayment}
          onClick={() => startPayment("pay")}
        >
          <JapaneseYen className="size-4 flex-shrink-0" />
          <span className="w-full">支払う</span>
        </Button>
      </div>
    </Card>
  );
}

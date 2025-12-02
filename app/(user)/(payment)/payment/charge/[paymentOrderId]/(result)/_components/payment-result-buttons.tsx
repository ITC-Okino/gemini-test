"use client";

import { createPaymentOrderAction } from "@/app/(user)/_service/payment/create-payment-order-action";
import { siteConfig } from "@/app/_config/site-config";
import { Button, buttonVariants } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { GetPaymentReturnType } from "../../../../_service/get-payment";

export function PaymentResultButtons({
  status,
}: { status: GetPaymentReturnType["status"] }) {
  const router = useRouter();
  const { toast } = useToast();

  const [isStartingPayment, startPaymentTransition] = useTransition();

  async function startPayment() {
    startPaymentTransition(async () => {
      const paymentOrder = await createPaymentOrderAction();

      if (!paymentOrder.ok) {
        return void toast({
          title: "スキャンの開始に失敗しました",
          description: paymentOrder.cause.title,
        });
      }

      router.push(`/payment/pay/${paymentOrder.data.id}`);
    });
  }

  return (
    <div className="flex flex-grow flex-col gap-6">
      {status === "SUCCESS" ? (
        <Button
          className="w-full"
          size="lg"
          onClick={startPayment}
          disabled={isStartingPayment}
        >
          続けて支払う
        </Button>
      ) : null}

      <Link
        href="/home"
        className={buttonVariants({
          className: "!bg-background !text-accent-foreground w-full border",
          size: "lg",
        })}
        prefetch={false}
      >
        {siteConfig.name}トップへ
      </Link>
    </div>
  );
}

import { useToast } from "@/core/components/ui/use-toast";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createPaymentOrderAction } from "../_service/payment/create-payment-order-action";

type UseStartPaymentOptions = {
  /**
   * 支払い開始後のリダイレクト先のパスに /scan を付与するかどうか
   */
  withScan?: boolean;
};

/**
 * 支払いを開始するためのhook
 */
export function useStartPayment(options: UseStartPaymentOptions = {}) {
  const router = useRouter();
  const { toast } = useToast();
  const [isStartingPayment, startPaymentTransition] = useTransition();

  const startPayment = async (type: string) => {
    startPaymentTransition(async () => {
      const result = await createPaymentOrderAction();

      if (!result.ok) {
        return void toast({
          title: "決済を開始できませんでした。",
          description: result.cause.title,
        });
      }

      const path = `/payment/${type}/${result.data.id}${options.withScan ? "/scan" : ""}`;
      router.push(path);
    });
  };

  return {
    startPayment,
    isStartingPayment,
  };
}

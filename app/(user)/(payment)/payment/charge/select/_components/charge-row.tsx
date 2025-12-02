"use client";

import { TableCell, TableRow } from "@/core/components/ui/table";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { cn } from "@/core/lib/utils";
import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { createPaymentOrderAction } from "../../../../../_service/payment/create-payment-order-action";

type Props = {
  title: string;
  method: "charge" | "transfer";
  isLast?: boolean;
};

export function ChargeRow({ title, method, isLast }: Props) {
  const router = useRouter();
  const { toast } = useToast();

  async function handleClick() {
    if (method === "charge") {
      try {
        const paymentOrder = await createPaymentOrderAction();
        if (paymentOrder.ok) {
          router.push(`/payment/charge/${paymentOrder.data.id}`);
        } else {
          // 失敗したらエラーメッセージを表示する
          toast({
            variant: "destructive",
            title: paymentOrder.cause.title,
            description: paymentOrder.cause.description,
          });
        }
      } catch (_error) {
        toast({
          variant: "destructive",
          title: "チャージに失敗しました。",
          description: errorMessages.SERVER_RESPONSE_ERROR,
        });
      }
    }
  }

  return (
    <TableRow
      onClick={handleClick}
      className="cursor-pointer hover:bg-muted/50"
    >
      <TableCell className={cn("w-full", !isLast && "border-b")}>
        {title}
      </TableCell>
      <TableCell className={cn("w-5 text-right", !isLast && "border-b")}>
        <ChevronRight className="size-4" />
      </TableCell>
    </TableRow>
  );
}

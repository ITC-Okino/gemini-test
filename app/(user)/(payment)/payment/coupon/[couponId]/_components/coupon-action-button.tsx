"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/core/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createCouponUsageAction } from "../_service/create-coupon-usage-action";
import type { GetCouponReturnType } from "../_service/get-coupon";
import { updateCouponUsageAction } from "../_service/update-coupon-usage-action";

type CouponActionButtonProps = {
  coupon: NonNullable<GetCouponReturnType>;
};

/**
 * クーポンのアクションボタン
 */
export function CouponActionButton({ coupon }: CouponActionButtonProps) {
  // クーポン未獲得の場合
  if (!coupon.usage) {
    return (
      <CreateCouponUsageButton
        merchantCouponId={coupon.id}
        merchantStoreName={coupon.store.name}
        discountAmount={coupon.discountAmount}
      />
    );
  }

  // クーポン獲得済み・未使用の場合
  if (coupon.usage.status === "UNUSED") {
    return <CouponUsageApplyButton merchantCouponUsageId={coupon.usage.id} />;
  }

  // クーポン使用済みの場合
  if (coupon.usage.status === "USED") {
    return (
      <Button
        disabled
        className={buttonVariants({
          size: "lg",
          className: "bg-foreground text-primary-foreground",
        })}
      >
        クーポン利用済み
      </Button>
    );
  }
}

/**
 * クーポンを獲得するボタン
 */
function CreateCouponUsageButton({
  merchantCouponId,
  merchantStoreName,
  discountAmount,
}: {
  merchantCouponId: string;
  merchantStoreName: string;
  discountAmount: number;
}) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      try {
        const result = await createCouponUsageAction({
          data: {
            merchantCouponId,
            merchantStoreName,
            discountAmount,
          },
        });

        if (!result.ok) {
          throw new Error("クーポンの獲得に失敗しました");
        }

        toast({
          description: (
            <div className="flex items-center gap-6">
              <CheckCircle2 className="h-6 w-6" />
              <span className="text-sm">クーポンを獲得しました</span>
            </div>
          ),
        });
        router.refresh();
      } catch (_) {
        toast({
          variant: "destructive",
          title: "クーポンの獲得に失敗しました",
        });
      }
    });
  }

  return (
    <Button size="lg" onClick={handleClick} disabled={isPending}>
      クーポンを獲得する
    </Button>
  );
}

/**
 * クーポン利用済み適用ボタン
 */
function CouponUsageApplyButton({
  merchantCouponUsageId,
}: {
  merchantCouponUsageId: string;
}) {
  const { toast } = useToast();

  const router = useRouter();

  const [isApplying, startApplyingTransition] = useTransition();

  /**
   * クーポンを利用済みにする
   */
  async function handleClick() {
    startApplyingTransition(async () => {
      try {
        const result = await updateCouponUsageAction({
          data: {
            merchantCouponUsageId,
          },
        });

        if (!result.ok) {
          throw new Error("クーポンの利用に失敗しました");
        }

        router.refresh();
        toast({ title: "クーポンを利用済みにしました" });
      } catch {
        toast({
          variant: "destructive",
          title: "クーポンの利用に失敗しました。",
        });
      }
    });
  }

  return (
    <div className="flex flex-col gap-3.5">
      <p className="text-center text-xs">
        このクーポンはご利用時に店舗へご提示ください
      </p>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button disabled={isApplying}>クーポンを利用する</Button>
        </AlertDialogTrigger>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>クーポンを利用済みにします</AlertDialogTitle>
            <AlertDialogDescription>
              OKを押すとこのクーポンは利用済みとなり、その操作を取り消すことはできません。
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction onClick={handleClick} disabled={isApplying}>
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

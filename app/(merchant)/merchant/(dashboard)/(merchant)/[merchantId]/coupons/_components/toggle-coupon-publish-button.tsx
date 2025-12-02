"use client";

import { ExternalLink, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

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
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { Card } from "@/core/components/ui/card";
import { useToast } from "@/core/components/ui/use-toast";
import { CouponStatusEnum } from "@/db/schema/coupon.enum";
import { toggleCouponPublishAction } from "../_service/toggle-coupon-publish-action";

type Props = {
  merchantId: string;
  merchantCouponId: string;
  status: string;
  disabled?: boolean;
  publicUrl?: string;
};

export default function ToggleCouponPublishButton({
  merchantId,
  merchantCouponId,
  status,
  disabled = false,
  publicUrl,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const isMutating = isFetching || isPending;
  const isActive = status === CouponStatusEnum.ACTIVE;

  const labelMap = isActive
    ? {
        cardTitle: "このクーポンは現在公開中です",
        buttonText: "非公開にする",
        dialogTitle: "このクーポンを非公開にしますか",
        dialogDescription:
          "クーポンを非公開にすると、利用者には表示されなくなります。必要に応じて再度公開することができます。",
        actionText: "非公開にする",
        variant: "destructive" as const,
      }
    : {
        cardTitle: "このクーポンは現在非公開です",
        buttonText: "公開する",
        dialogTitle: "このクーポンを公開しますか",
        dialogDescription:
          "クーポンを公開すると、利用者に表示されるようになります。",
        actionText: "公開する",
        variant: "default" as const,
      };

  async function onClick() {
    setIsFetching(true);
    try {
      const result = await toggleCouponPublishAction({
        merchantId,
        merchantCouponId,
      });

      if (!result.ok) {
        toast({
          title: result.cause.title,
          description: result.cause.description,
        });
        return;
      }

      startTransition(() => {
        router.refresh();
      });
      toast({
        title: isActive ? "公開停止しました" : "公開しました",
        description: isActive
          ? "クーポンの公開を停止しました"
          : "クーポンを公開しました",
      });
      setIsOpen(false);
    } finally {
      setIsFetching(false);
    }
  }

  return (
    <Card className="flex max-w-md flex-col gap-4 p-6">
      <div>{labelMap.cardTitle}</div>
      {isActive && publicUrl && (
        <a
          href={publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center break-all text-sm"
        >
          {publicUrl}
          <ExternalLink className="ml-1 size-4" />
        </a>
      )}
      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogTrigger asChild>
          <Button
            disabled={isMutating || disabled}
            variant={labelMap.variant}
            className="w-fit"
          >
            {isMutating && <Loader2 className="mr-2 size-4 animate-spin" />}
            {labelMap.buttonText}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{labelMap.dialogTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {labelMap.dialogDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                onClick();
              }}
            >
              <ButtonLoader loading={isMutating} />
              {labelMap.actionText}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

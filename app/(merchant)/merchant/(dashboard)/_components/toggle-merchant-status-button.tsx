"use client";

import { Loader2 } from "lucide-react";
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
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import type { ActiveStatus } from "@/db/schema";
import { toggleMerchantStatusAction } from "../_service/toggle-merchant-status-action";

type Props = {
  id: string;
  merchantId: string;
  name: string;
  status: ActiveStatus;
  disabled: boolean;
  isActivePointReward: boolean; // ポイント交換商品に紐づけられているかどうか
};

/**
 * [概要]
 * MerchantのActive, Inactiveステータスを変更する
 */
export default function ToggleMerchantStatusButton(props: Props) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  // Create inline loading UI
  const isMutating = isFetching || isPending;

  const activeTo: ActiveStatus =
    props.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

  const labelMap =
    props.status === "ACTIVE"
      ? props.isActivePointReward
        ? {
            buttonText: "この加盟店を無効にする",
            dialogTitle: "加盟店を無効にできませんでした",
            dialogDescription:
              "有効なポイント交換商品があるため、無効にできませんでした。加盟店を無効にするには、関連するポイント交換商品を非公開または公開終了した上でクーポンの利用期限が終了している必要があります。",
            actionText: "OK",
            variant: "destructive" as const,
            actionVariant: "default" as const,
          }
        : {
            buttonText: "この加盟店を無効にする",
            dialogTitle: "この加盟店を無効にしますか",
            dialogDescription: `${props.name}を無効にすると、対象アカウントはログインできなくなります。必要に応じて再度公開することができます。`,
            actionText: "無効にする",
            variant: "destructive" as const,
            actionVariant: "destructive" as const,
          }
      : {
          buttonText: "この加盟店を有効にする",
          dialogTitle: "この加盟店を有効にしますか",
          dialogDescription: `${props.name}を有効にすると、再度ログインできるようになります。`,
          actionText: "有効にする",
          variant: "default" as const,
          actionVariant: "default" as const,
        };

  // ボタンクリック時
  async function onClick() {
    // ポイント交換商品に紐づけられている場合は、無効にできない
    if (props.isActivePointReward) {
      setIsOpen(false);
      return;
    }

    setIsFetching(true);
    try {
      const result = await toggleMerchantStatusAction({
        data: {
          id: props.id,
          status: activeTo,
        },
      });
      if (result.ok) {
        startTransition(() => {
          router.refresh();
        });
      }
      toast({
        title: "ステータスを変更しました",
        description: "加盟店のステータスを変更しました",
      });
      setIsOpen(false);
    } catch (_e) {
      toast({
        title: "ステータスの変更に失敗しました。",
        description: errorMessages.SERVER_RESPONSE_ERROR,
      });
    }
    setIsFetching(false);
  }

  return (
    <div>
      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogTrigger asChild>
          <Button
            disabled={isMutating || props.disabled}
            size="sm"
            variant={labelMap.variant}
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
              variant={labelMap.actionVariant}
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
    </div>
  );
}

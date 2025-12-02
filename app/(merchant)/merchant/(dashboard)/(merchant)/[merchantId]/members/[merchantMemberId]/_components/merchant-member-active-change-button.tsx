"use client";

import type { ActiveStatus } from "@/db";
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
import { changeMerchantMemberActiveAction } from "../_service/change-merchant-member-active-action";

type Props = {
  merchantId: string;
  merchantMemberId: string;
  merchantMemberName: string;
  status: ActiveStatus;
};

/**
 * [概要]
 * 加盟店メンバーのActive, Inactiveステータスを変更する
 */
export default function MerchantMemberActiveChangeButton(props: Props) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  // Create inline loading UI
  const isMutating = isFetching || isPending;

  const activeTo: ActiveStatus =
    props.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

  const labels =
    props.status === "ACTIVE"
      ? {
          button: "このアカウントを無効にする",
          title: "アカウントを無効にしますか",
          description: `${props.merchantMemberName}のアカウントを無効にすると、対象アカウントはログインできなくなります。必要に応じて再度有効にすることができます。`,
          action: "無効にする",
          variant: "destructive" as const,
        }
      : {
          button: "このアカウントを有効にする",
          title: "このアカウントを有効にしますか",
          description: `${props.merchantMemberName}のアカウントを有効にすると、再度ログインできるようになります。`,
          action: "有効にする",
          variant: undefined,
        };

  // ボタンクリック時
  async function onClick() {
    setIsFetching(true);
    try {
      const result = await changeMerchantMemberActiveAction({
        data: {
          id: props.merchantMemberId,
          merchantId: props.merchantId,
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
        description: "加盟店メンバーのステータスを変更しました",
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
          <Button size="sm" variant={labels.variant}>
            {isMutating && <Loader2 className="mr-2 size-4 animate-spin" />}
            {labels.button}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{labels.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {labels.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction
              variant={labels.variant}
              onClick={(e) => {
                e.preventDefault();
                onClick();
              }}
            >
              <ButtonLoader loading={isMutating} />
              {labels.action}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

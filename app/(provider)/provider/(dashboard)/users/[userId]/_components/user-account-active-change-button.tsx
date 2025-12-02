"use client";

import type { ActiveStatus } from "@/db/enum";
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
import { changeUserAccountActiveAction } from "../../_service/change-user-account-active-action";

type Props = {
  userAccountId: string;
  name: string;
  status: ActiveStatus;
  disabled: boolean;
};

/**
 * [概要]
 * 利用者の利用状態を変更する
 */
export default function UserAccountActiveChangeButton(props: Props) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  // Create inline loading UI
  const isMutating = isFetching || isPending;

  const activeTo: ActiveStatus =
    props.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

  const labelMap =
    props.status === "ACTIVE"
      ? {
          buttonText: "このユーザーの利用を停止する",
          dialogTitle: "このユーザーの利用を停止しますか",
          dialogDescription: `${props.name}のアカウントの利用を停止すると、対象アカウントはログインできなくなります。必要に応じて利用を再開できます。`,
          actionText: "停止する",
          variant: "destructive" as const,
        }
      : {
          buttonText: "このユーザーの利用を再開する",
          dialogTitle: "このユーザーの利用を再開しますか",
          dialogDescription: `${props.name}のアカウントの利用を再開すると、再度ログインできるようになります。`,
          actionText: "再開する",
          variant: "default" as const,
        };

  // ボタンクリック時
  async function onClick() {
    setIsFetching(true);
    try {
      const result = await changeUserAccountActiveAction({
        data: {
          id: props.userAccountId,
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
        description: "メンバーのステータスを変更しました",
      });
      setOpen(false); // ダイアログを閉じる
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
      <AlertDialog open={open} onOpenChange={setOpen}>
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
              variant={labelMap.variant}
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

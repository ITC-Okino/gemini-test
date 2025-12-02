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
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import { changeMiniAppStatusAction } from "../../_service/change-mini-app-status-action";

type Props = {
  miniAppId: string;
  name: string;
  disabled: boolean;
};

/**
 * [概要]
 * ミニアプリの有効・無効ステータスを変更する。
 */
export default function MiniAppStatusChangeButton(props: Props) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  // Create inline loading UI
  const isMutating = isFetching || isPending;

  const disabledTo = !props.disabled;

  const labelMap = props.disabled
    ? {
        buttonText: "このミニアプリを有効にする",
        dialogTitle: "このミニアプリを有効にしますか",
        dialogDescription: `${props.name}を有効にすると、再度利用できるようになります。`,
        actionText: "有効にする",
        variant: "default" as const,
      }
    : {
        buttonText: "このミニアプリを無効にする",
        dialogTitle: "このミニアプリを無効にしますか",
        dialogDescription: `${props.name}を無効にすると、利用できなくなります。必要に応じて再度有効にすることができます。`,
        actionText: "無効にする",
        variant: "destructive" as const,
      };

  // ボタンクリック時
  async function onClick() {
    setIsFetching(true);
    try {
      const result = await changeMiniAppStatusAction({
        data: {
          id: props.miniAppId,
          disabled: disabledTo,
        },
      });
      if (result.ok) {
        startTransition(() => {
          router.refresh();
        });
        toast({
          title: "ステータスを変更しました",
          description: "ミニアプリのステータスを変更しました",
        });
        setOpen(false);
      } else {
        toast({
          title: result.cause.title,
          description: result.cause.description,
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "ステータスの変更に失敗しました。",
        description: errorMessages.SERVER_RESPONSE_ERROR,
        variant: "destructive",
      });
    }
    setIsFetching(false);
  }

  return (
    <div>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button disabled={isMutating} size="sm" variant={labelMap.variant}>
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

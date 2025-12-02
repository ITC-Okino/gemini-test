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
import { errorMessages } from "@/core/lib/exceptions/error-message";
import {
  type ContentsStatus,
  ContentsStatusEnum,
} from "@/db/schema/contents.enum";
import Link from "next/link";
import { toggleInformationStatusAction } from "../_service/toggle-information-status-action";

type Props = {
  id: string;
  title: string;
  status: ContentsStatus;
  disabled: boolean;
  publicUrl: string;
};

/**
 * [概要]
 * お知らせのActive, Inactiveステータスを変更する
 */
export default function ToggleInformationStatusButton(props: Props) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  // Create inline loading UI
  const isMutating = isFetching || isPending;
  const isActive = props.status === ContentsStatusEnum.ACTIVE;

  const activeTo: ContentsStatus = isActive
    ? ContentsStatusEnum.INACTIVE
    : ContentsStatusEnum.ACTIVE;

  const labelMap = isActive
    ? {
        cardTitle: "この記事は現在公開中です",
        buttonText: "非公開にする",
        dialogTitle: "このお知らせを非公開にしますか",
        dialogDescription: `${props.title}を非公開にすると、利用者には表示されなくなります。必要に応じて再度公開することができます。`,
        actionText: "非公開にする",
        variant: "outline" as const,
      }
    : {
        cardTitle: "この記事は非公開のため利用者に表示されていません",
        buttonText: "公開する",
        dialogTitle: "このお知らせを公開しますか",
        dialogDescription: `${props.title}を公開すると、利用者に表示されるようになります。`,
        actionText: "公開する",
        variant: "default" as const,
      };

  // ボタンクリック時
  async function onClick() {
    setIsFetching(true);
    try {
      const result = await toggleInformationStatusAction({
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
        title: isActive ? "公開停止しました" : "公開しました",
        description: isActive
          ? "お知らせの公開を停止しました"
          : "お知らせを公開しました",
      });
      setIsOpen(false);
    } catch (_e) {
      toast({
        title: isActive ? "公開停止に失敗しました" : "公開に失敗しました",
        description: errorMessages.SERVER_RESPONSE_ERROR,
      });
    }
    setIsFetching(false);
  }

  return (
    <Card className="flex max-w-md flex-col gap-4 p-6">
      {/* カードタイトル */}
      <div>{labelMap.cardTitle}</div>
      {/* 公開中の場合はリンクを表示 */}
      {isActive && (
        <Link
          target="_blank"
          href={props.publicUrl}
          prefetch={false}
          className="flex items-center break-all text-sm"
        >
          {props.publicUrl}
          <ExternalLink className="ml-1 size-4" />
        </Link>
      )}
      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogTrigger asChild>
          <Button
            disabled={isMutating || props.disabled}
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

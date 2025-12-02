"use client";

import { deletePointEventAction } from "@/app/_service/point/event/pointEventId/delete-point-event-action";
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
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

type Props = {
  pointEvent: {
    id: string;
    name: string;
  };
  disabled: boolean;
  merchantId?: string;
};

/**
 * [概要]
 * ポイントイベントの削除ボタン
 */
export default function DeletePointEventButton({
  pointEvent,
  disabled,
  merchantId,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);

  const isMutating = isFetching || isPending;

  // 削除ボタンクリック時
  async function onClick() {
    setIsFetching(true);
    try {
      // ポイントイベント削除
      const result = await deletePointEventAction({
        data: {
          id: pointEvent.id,
        },
        merchantId,
      });
      if (!result.ok) {
        throw new Error(result.cause.description);
      }
      startTransition(() => {
        const queryParams = new URLSearchParams();
        if (merchantId) {
          queryParams.set("status", "DRAFT");
        }
        queryParams.set("status", "PENDING");
        queryParams.set("status", "REJECTED");
        queryParams.set("status", "ACTIVE");
        queryParams.set("status", "INACTIVE");

        const pageBackTo = merchantId
          ? `/merchant/${merchantId}/point/event?${queryParams.toString()}`
          : `/provider/point/event?${queryParams.toString()}`;
        router.push(pageBackTo);
      });
      toast({
        title: "削除しました",
        description: `${pointEvent.name}を削除しました`,
      });
    } catch {
      toast({
        title: "削除に失敗しました。",
        description: errorMessages.SERVER_RESPONSE_ERROR,
      });
    }
    setIsFetching(false);
  }

  // ポイントイベントに関連データが存在しない場合のみ表示
  return (
    <div>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            disabled={isMutating || disabled}
            size="sm"
            variant="destructive"
          >
            <Trash2 className="mr-2 size-4" />
            このイベントを削除する
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              このポイントイベントを削除しますか
            </AlertDialogTitle>
            <AlertDialogDescription>
              削除すると復元できません。よろしいですか？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onClick}>
              <ButtonLoader loading={isMutating} />
              削除する
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

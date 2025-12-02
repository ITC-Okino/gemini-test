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
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import { deleteMerchantAction } from "../_service/delete-merchant-action";
import type { GetMerchantType } from "../_service/get-merchant";

type Props = {
  merchant: Pick<GetMerchantType, "id" | "name">;
  disabled: boolean;
};

/**
 * [概要]
 * MerchantStoreの削除ボタン
 */
export default function DeleteMerchantButton({ merchant, disabled }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);

  const isMutating = isFetching || isPending;

  // 削除ボタンクリック時
  async function onClick() {
    setIsFetching(true);
    try {
      // 加盟店削除
      const result = await deleteMerchantAction({
        data: {
          id: merchant.id,
        },
      });
      if (!result.ok) {
        throw new Error(result.cause.description);
      }
      startTransition(() => {
        router.push("/merchant");
      });

      toast({
        title: "削除しました",
        description: `${merchant.name}を削除しました`,
      });
    } catch {
      toast({
        title: "削除に失敗しました。",
        description: errorMessages.SERVER_RESPONSE_ERROR,
      });
    }
    setIsFetching(false);
  }

  // 加盟店のステータスが無効または、関連データが存在しない場合は表示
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
            削除する
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>この加盟店を削除しますか</AlertDialogTitle>
            <AlertDialogDescription>
              {merchant.name}を削除すると、復元できません。よろしいですか？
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

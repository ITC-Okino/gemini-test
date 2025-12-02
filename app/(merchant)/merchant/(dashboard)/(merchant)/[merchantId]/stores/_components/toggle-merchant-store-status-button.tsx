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
import { toggleMerchantStoreStatusAction } from "../_service/toggle-merchant-store-status-action";

type Props = {
  id: string;
  merchantId: string;
  status: ActiveStatus;
  disabled: boolean;
};

/**
 * [概要]
 * MerchantStoreのActive, Inactiveステータスを変更する
 */
export default function ToggleMerchantStoreStatusButton(props: Props) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  // Create inline loading UI
  const isMutating = isFetching || isPending;

  const activeTo: ActiveStatus =
    props.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

  // ボタンクリック時
  async function onClick() {
    setIsFetching(true);
    try {
      const result = await toggleMerchantStoreStatusAction({
        data: {
          id: props.id,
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
        description: "店舗のステータスを変更しました",
      });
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
      {props.status === "ACTIVE" ? (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              disabled={isMutating || props.disabled}
              size="sm"
              variant="destructive"
            >
              {isMutating && <Loader2 className="mr-2 size-4 animate-spin" />}
              この店舗を無効にする
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>店舗を無効にしますか？</AlertDialogTitle>
              <AlertDialogDescription>
                店舗を無効にすると、一般ユーザーには表示されなくなります。必要に応じて再度公開することができます。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>キャンセル</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={(e) => {
                  e.preventDefault();
                  onClick();
                }}
              >
                <ButtonLoader loading={isMutating} />
                無効にする
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <Button
          disabled={isMutating || props.disabled}
          size="sm"
          onClick={(e) => {
            e.preventDefault();
            onClick();
          }}
        >
          <ButtonLoader loading={isMutating} />
          この店舗を有効にする
        </Button>
      )}
    </div>
  );
}

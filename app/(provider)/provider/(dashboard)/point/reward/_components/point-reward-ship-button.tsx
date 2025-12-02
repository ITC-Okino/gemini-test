"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { shipPointRewardAction } from "../_service/ship-point-reward-actiont";

/**
 * ポイント交換商品の発送状態を更新するボタン
 */
export default function PointRewardShipButton(props: {
  id: string;
  // 発送済み状態
  shipped: boolean;
  // 発送状態変更ボタンを非表示にするかどうか
  hiddenStatusChanger?: boolean;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const isMutating = isFetching || isPending;

  const { toast } = useToast();
  const router = useRouter();

  async function onClickShip() {
    setIsFetching(true);
    const result = await shipPointRewardAction({
      data: {
        id: props.id,
      },
    });
    if (result.ok === true) {
      toast({
        title: "発送状態を更新しました",
      });
      startTransition(() => {
        router.refresh();
      });
    } else {
      toast({
        variant: "destructive",
        title: result.cause.title,
        description: result.cause.description,
      });
    }
    setIsFetching(false);
  }

  return (
    <div className="flex items-center justify-between gap-2">
      {props.shipped ? (
        <span>発送済み</span>
      ) : (
        <>
          {!isMutating && <span>未発送</span>}
          {!props.hiddenStatusChanger && (
            <Button
              disabled={isMutating}
              size="sm"
              variant="outline"
              onClick={onClickShip}
              className="w-fit"
            >
              <ButtonLoader loading={isMutating} />
              発送済み
            </Button>
          )}
        </>
      )}
    </div>
  );
}

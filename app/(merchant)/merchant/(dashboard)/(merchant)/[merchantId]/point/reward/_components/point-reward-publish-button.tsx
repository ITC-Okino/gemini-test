"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { togglePointRewardPublishAction } from "../_service/toggle-point-reward-publish-action";

/**
 * ポイント交換商品の公開、非公開を切り替えるボタン
 */
export default function PointRewardPublishButton(props: {
  id: string;
  merchantId: string; // 加盟店ID
  published: boolean; // 公開状態
  readonly?: boolean; // 読み取り専用かどうか
}) {
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const isMutating = isFetching || isPending;

  const { toast } = useToast();
  const router = useRouter();

  async function onClickPublish() {
    setIsFetching(true);
    const result = await togglePointRewardPublishAction({
      data: {
        id: props.id,
        merchantId: props.merchantId,
        published: !props.published,
      },
    });
    if (result.ok === true) {
      toast({
        title: "公開状態を更新しました",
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
    <div className="flex max-w-md flex-col gap-2 rounded-md border bg-white p-6 text-sm">
      {props.published ? (
        <>
          <span>この商品は現在公開中です</span>
          <Button
            disabled={isMutating || props.readonly}
            size="sm"
            variant="secondary"
            onClick={onClickPublish}
            className="w-fit"
          >
            <ButtonLoader loading={isMutating} />
            公開停止する
          </Button>
        </>
      ) : (
        <>
          <span>この商品は現在非公開です</span>
          <Button
            disabled={isMutating || props.readonly}
            size="sm"
            variant="default"
            onClick={onClickPublish}
            className="w-fit"
          >
            <ButtonLoader loading={isMutating} />
            公開する
          </Button>
        </>
      )}
    </div>
  );
}

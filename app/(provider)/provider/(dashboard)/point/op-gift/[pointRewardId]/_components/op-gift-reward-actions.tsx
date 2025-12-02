"use client";

import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleOPGiftRewardPublishAction } from "../_service/toggle-op-gift-reward-publish-action";

type Props = {
  reward: {
    id: string;
    status: string;
  };
  stockSummary: {
    available: number;
  };
  readonly?: boolean;
};

/**
 * [概要]
 * OPギフト商品のアクションボタン
 *
 * [機能]
 * - 公開/非公開切り替え
 * - 在庫0の場合のアラート表示
 */
export default function OPGiftRewardActions({
  reward,
  stockSummary,
  readonly,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isFetching, setIsFetching] = useState(false);
  const isMutating = isFetching || isPending;

  const isPublished = reward.status === "ACTIVE";
  const hasStock = stockSummary.available > 0;

  async function handleTogglePublish() {
    setIsFetching(true);
    const result = await toggleOPGiftRewardPublishAction({
      data: {
        id: reward.id,
        published: !isPublished,
      },
    });

    if (result.ok) {
      toast({
        title: "公開状態を更新しました",
      });
      startTransition(() => {
        router.refresh();
      });
    } else {
      toast({
        variant: "destructive",
        title: result.cause?.title || "操作に失敗しました",
        description: result.cause?.description,
      });
    }
    setIsFetching(false);
  }

  // 在庫0の場合は専用のアラートを表示
  if (!hasStock) {
    return (
      <div className="flex max-w-md flex-col gap-2 rounded-md border bg-white p-6">
        <span className="text-sm">
          OPギフトコードの在庫が0のため、この商品は現在非公開になっています。OPギフトコード管理からコード在庫を登録してください。
        </span>
        <Link href={`/provider/point/op-gift/${reward.id}/card-stock`}>
          <Button size="sm" variant="default" className="w-fit">
            OPギフトコード管理へ
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex max-w-md flex-col gap-2 rounded-md border bg-white p-6">
      {isPublished ? (
        <>
          <span>この商品は現在公開中です</span>
          <Button
            disabled={isMutating || readonly}
            size="sm"
            variant="secondary"
            onClick={handleTogglePublish}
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
            disabled={isMutating || readonly}
            size="sm"
            variant="default"
            onClick={handleTogglePublish}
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

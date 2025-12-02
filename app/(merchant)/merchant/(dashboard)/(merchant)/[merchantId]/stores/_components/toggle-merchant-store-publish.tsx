"use client";

import { Button } from "@/core/components/ui/button";
import { Card, CardContent } from "@/core/components/ui/card";
import { toast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { type ActiveStatus, ActiveStatusEnum } from "@/db/schema";
import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import toggleMerchantStorePublishAction from "../_service/toggle-merchant-store-publish-action";

type Props = {
  status: ActiveStatus;
  published: boolean;
  merchantId: string;
  storeId: string;
  disabled?: boolean;
};

/**
 * 店舗の公開/非公開切り替えコンポーネント
 *
 * [概要]
 * MerchantStoreの公開/非公開を切り替える
 */
export default function ToggleMerchantStorePublish({
  status,
  published,
  merchantId,
  storeId,
  disabled,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState(false);
  const isMutating = isFetching || isPending;
  const isActive = status === ActiveStatusEnum.ACTIVE;
  const storeUrl = `${process.env.NEXT_PUBLIC_APP_URL}/stores/${storeId}`;

  async function onClick() {
    setIsFetching(true);
    try {
      // 公開/非公開切り替え
      const result = await toggleMerchantStorePublishAction({
        merchantId,
        storeId,
      });

      if (result.ok) {
        startTransition(() => {
          router.refresh();
        });
      }

      toast({
        title: "公開ステータスを変更しました",
        description: "店舗の公開ステータスを変更しました",
      });
    } catch (_e) {
      toast({
        title: "公開ステータスの変更に失敗しました。",
        description: errorMessages.SERVER_RESPONSE_ERROR,
      });
    }
    setIsFetching(false);
  }

  const content = published
    ? {
        description: "この店舗は現在公開中です。",
        buttonText: "非公開にする",
        variant: "outline",
      }
    : {
        description: "この店舗は現在非公開のため、利用者に表示されていません。",
        buttonText: "公開する",
        variant: "default",
      };

  return (
    <Card className="w-full max-w-md pt-6">
      <CardContent>
        <p className="mb-4">{content.description}</p>
        <div className="mb-4">
          {/* 店舗詳細ページへのリンク */}
          <Link
            href={storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-primary-700 text-sm"
            prefetch={false}
          >
            {storeUrl}
            <ExternalLinkIcon className="ml-1 inline-block h-4 w-4" />
          </Link>
        </div>
        {/* 公開/非公開切り替えボタン */}
        <Button
          variant={content.variant as "default" | "outline"}
          onClick={onClick}
          disabled={isMutating || !isActive || disabled}
        >
          {content.buttonText}
        </Button>
      </CardContent>
    </Card>
  );
}

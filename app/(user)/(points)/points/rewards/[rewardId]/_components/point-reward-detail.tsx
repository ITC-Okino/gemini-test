"use client";

import { OdakyuOneRequiredAlert } from "@/app/(user)/(payment)/payment/point/_components/odakyu-one-required-alert";
import { checkExceededMaxCount } from "@/app/(user)/_service/pointReward/check-exceeded-max-count";
import type { GetPointRewardType } from "@/app/(user)/_service/pointReward/get-point-reward";
import { checkExceedsLimit } from "@/app/(user)/_utils/pointReward/check-exceeds-limit";
import { getPointRewardIssuer } from "@/app/(user)/_utils/pointReward/get-point-reward-issuer";
import { opGiftConfig } from "@/app/_config/op-gift/config";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/core/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { Separator } from "@/core/components/ui/separator";
import { dateFormat } from "@/core/lib/date";
import { ChevronRightIcon, PlusIcon } from "lucide-react";
import { MinusIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useState } from "react";
import type { ListStoresReturnType } from "../_service/list-stores";
import { StoreList } from "./store-list";

export default function PointRewardDetail({
  reward,
  minCount = 1,
  maxCount = 99,
  stores,
  odakyuOneConnected,
}: {
  reward: GetPointRewardType;
  minCount?: number;
  maxCount?: number;
  stores: ListStoresReturnType;
  odakyuOneConnected: boolean;
}) {
  const router = useRouter();
  const [count, setCount] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // 表示する店舗一覧（最大3件）
  const displayStores = stores.slice(0, 3);

  // 使えるお店一覧を表示するかどうか
  const showStoreList =
    reward.category === "COUPON" || reward.category === "EXPERIENCE";

  // OPギフトかどうか
  const isOPGift = reward.category === "OP_GIFT";

  const rewardId = reward.id;
  // 数量を選択できるかどうか
  const countable =
    reward.category === "PRODUCT" || reward.category === "DONATION";
  // 必要なポイント
  const requiredPoint = reward.requiredPoint * count;

  const issuer = isOPGift
    ? opGiftConfig.issuer
    : getPointRewardIssuer({
        isCreatedMerchant: !!reward.createdByMerchantId,
        storeName: reward.store?.name,
        merchantName: reward.merchant?.name,
        providerDivisionName: reward.providerDivision?.name,
      });

  // 交換手続きへ進む
  function handleProceed() {
    if (countable) {
      if (Number.isNaN(count) || count < minCount || count > maxCount) {
        return;
      }

      const searchParams = new URLSearchParams({
        count: count.toString(),
      });

      startTransition(async () => {
        // 交換可能な上限数を超えているかどうかを確認
        const {
          exceeded,
          limitCount,
          count: currentCount,
        } = await checkExceededMaxCount(rewardId);

        // 交換上限を超えているか、交換可能な上限数を交換数が超えているかどうかを確認
        if (exceeded || checkExceedsLimit(currentCount, count, limitCount)) {
          // 交換不可のダイアログを表示
          return setIsDialogOpen(true);
        }

        router.push(
          `/payment/point/rewards/${rewardId}/confirm?${searchParams.toString()}`,
        );
      });
    } else {
      startTransition(() => {
        router.push(`/payment/point/rewards/${rewardId}/confirm`);
      });
    }
  }

  return (
    <div className="flex flex-col">
      {/* 商品画像 */}
      <Image
        src={reward.image || opGiftConfig.defaultImage}
        width={450}
        height={300}
        alt="thumbnail"
        className="aspect-[3/2] w-full object-cover"
      />
      {/* 商品情報 */}
      <div className="mt-2 flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-2">
          <div className="text-muted-foreground text-sm">{issuer}</div>

          <h2 className="font-bold">{reward.name}</h2>
        </div>

        {/* 必要なポイント */}
        <dl className="grid grid-cols-[auto,auto] items-center justify-between gap-4 overflow-x-auto whitespace-nowrap text-sm">
          <dt>必要なポイント</dt>
          <dd className="text-right">
            <span className="font-semibold text-xl">
              {requiredPoint.toLocaleString()}
            </span>
            <span className="ml-1">pt</span>
          </dd>

          {isOPGift ? (
            <>
              <dt>利用期限</dt>
              <dd className="text-right">{opGiftConfig.expirationLabel}</dd>
            </>
          ) : (
            <>
              <dt>交換期限</dt>
              <dd className="text-right">
                {dateFormat(reward.endAt, "yyyy年M月d日")}
              </dd>

              {(reward.category === "COUPON" ||
                reward.category === "EXPERIENCE") &&
              reward.validUntil ? (
                <>
                  <dt>利用期限</dt>
                  <dd className="text-right">
                    {dateFormat(reward.validUntil, "yyyy年M月d日")}
                  </dd>
                </>
              ) : null}
            </>
          )}
        </dl>
      </div>

      {/* 商品説明 */}
      {isOPGift ? (
        <div className="flex flex-col gap-4 px-4">
          <Separator />

          {/* 冒頭説明 */}
          <div className="whitespace-pre-wrap text-sm">
            {opGiftConfig.description.intro}
          </div>

          {/* メール案内ボックス */}
          <div className="whitespace-pre-wrap rounded-2xl bg-muted p-3.5 font-bold text-sm">
            {opGiftConfig.description.emailNotice}
          </div>

          {/* ご利用方法 */}
          <div className="whitespace-pre-wrap text-sm">
            {opGiftConfig.description.usage}
          </div>

          {/* 注意事項 */}
          <div className="whitespace-pre-wrap text-muted-foreground text-xs">
            {opGiftConfig.notice}
          </div>

          <Separator />
        </div>
      ) : (
        <div className="px-4">
          <Separator />

          <div className="flex flex-col gap-4 whitespace-pre-line py-4">
            <div className="text-sm">{reward.description}</div>
            {reward.notice && (
              <div className="text-muted-foreground text-xs">
                {reward.notice}
              </div>
            )}
          </div>

          <Separator />
        </div>
      )}

      {/* 利用者の操作 */}
      <div className="mt-6">
        <div className="flex flex-col gap-6">
          {countable && (
            // 数量選択
            <div className="flex items-center justify-center gap-3">
              <span className="text-sm">数量</span>
              <div className="flex items-center gap-4">
                <Button
                  size="icon"
                  variant="outline-icon"
                  onClick={() =>
                    setCount((prev) => Math.max(prev - 1, minCount))
                  }
                  disabled={count <= minCount}
                >
                  <MinusIcon className="size-4" />
                </Button>
                <div className="w-[2em] text-center font-semibold text-lg">
                  {count}
                </div>
                <Button
                  size="icon"
                  variant="outline-icon"
                  onClick={() =>
                    setCount((prev) => Math.min(prev + 1, maxCount))
                  }
                  disabled={count >= maxCount}
                >
                  <PlusIcon className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {/* 使えるお店一覧 */}
          {showStoreList && (
            <div className="space-y-2 px-4">
              <div className="font-semibold">使えるお店</div>
              <StoreList stores={displayStores} />

              {/* 使えるお店が4件以上ある場合は、すべてのお店を確認するリンクを表示 */}
              {stores.length > 3 && (
                <Link
                  href={`/points/rewards/${rewardId}/stores`}
                  className={buttonVariants({
                    variant: "ghost",
                    size: "lg",
                    className: "flex w-full items-center justify-between gap-2",
                  })}
                  prefetch={false}
                >
                  <span className="w-full text-center">
                    すべてのお店を確認する
                  </span>
                  <ChevronRightIcon className="size-4 shrink-0" />
                </Link>
              )}
            </div>
          )}

          {/* アクションボタン */}
          <div className="flex flex-col gap-6 p-3">
            {/* OPギフトで小田急ONE未連携の場合は警告アラートを表示 */}
            {!(isOPGift && !odakyuOneConnected) ? (
              <Button onClick={handleProceed} disabled={isPending}>
                <ButtonLoader loading={isPending} />
                交換手続きへ進む
              </Button>
            ) : (
              <Link href="/account">
                <OdakyuOneRequiredAlert />
              </Link>
            )}

            {/* 交換上限超過ダイアログ */}
            <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    ポイントを交換できませんでした
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    この商品は交換可能な上限を超えたため、交換できませんでした。
                    <br />
                    他の商品から選択してください。
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel asChild>
                    <Link
                      href="/points/rewards"
                      prefetch={false}
                      className={buttonVariants({ variant: "default" })}
                    >
                      他の商品を見る
                    </Link>
                  </AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Link
              href="/points/rewards"
              className={buttonVariants({ variant: "secondary" })}
              prefetch={false}
            >
              一覧へ戻る
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

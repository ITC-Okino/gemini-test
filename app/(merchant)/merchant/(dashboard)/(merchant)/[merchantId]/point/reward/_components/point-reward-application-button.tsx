"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import type { PointRewardApplicationStatusType } from "@/db/schema/point.enum";
import { AlertCircle, MessageSquareText } from "lucide-react";
import { updatePointRewardToApplicationStatusAction } from "../_service/update-point-reward-application-status";

type Props = {
  merchantId: string;
  id: string;
  requestStatus: PointRewardApplicationStatusType | null;
  rejectionReason: string | null;
};

/**
 * ポイント交換商品の申請、承認、却下を切り替えるボタン
 */
export default function PointRewardApplicationButton({
  merchantId,
  id,
  requestStatus,
  rejectionReason,
}: Props) {
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const isMutating = isFetching || isPending;

  const { toast } = useToast();
  const router = useRouter();

  // 申請ボタンを押したときの処理
  async function onClickApplication() {
    setIsFetching(true);
    const result = await updatePointRewardToApplicationStatusAction({
      merchantId,
      pointRewardId: id,
    });
    if (result.ok === true) {
      toast({
        title: "承認を申請しました",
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

  // 承認済み
  if (requestStatus === "APPROVED") {
    return null;
  }

  // 申請中
  if (requestStatus === "PENDING") {
    return (
      <div className="flex max-w-md gap-4 rounded-md border bg-white p-4">
        <AlertCircle className="size-6" />
        <div className="flex flex-col gap-1">
          <span>承認を申請しました。</span>
          <span className="text-sm">
            自治体が承認するとポイント交換商品が公開されます。
          </span>
        </div>
      </div>
    );
  }

  // 申請前
  if (requestStatus === "DRAFT") {
    return (
      <div className="flex max-w-md flex-col gap-2 rounded-md border bg-white p-6">
        <span className="text-sm">
          ポイント交換商品を公開するには、自治体の承認が必要です。
        </span>
        <Button
          disabled={isMutating}
          size="sm"
          onClick={onClickApplication}
          className="w-fit"
        >
          <ButtonLoader loading={isMutating} />
          申請
        </Button>
      </div>
    );
  }

  // 申請却下時
  if (requestStatus === "REJECTED") {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex max-w-md flex-col gap-2 rounded-md border bg-white p-6">
          <span className="text-sm">
            申請が却下されました。内容を修正し、再度申請してください。
          </span>
          <Button
            disabled={isMutating}
            size="sm"
            onClick={onClickApplication}
            className="w-fit"
          >
            <ButtonLoader loading={isMutating} />
            申請
          </Button>
        </div>

        <div className="flex max-w-md gap-4 rounded-md border p-4">
          <MessageSquareText className="size-6 flex-shrink-0" />
          <div className="space-y-1">
            <div>却下理由</div>
            <p className="text-sm">{rejectionReason}</p>
          </div>
        </div>
      </div>
    );
  }
}

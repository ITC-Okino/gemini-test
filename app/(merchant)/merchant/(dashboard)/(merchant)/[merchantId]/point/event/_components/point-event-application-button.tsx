"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import type { PointEventApplicationStatusType } from "@/db/schema/point.enum";
import { AlertCircle } from "lucide-react";
import { updatePointEventToApplicationStatusAction } from "../[pointEventId]/_service/update-point-event-application-status";

type Props = {
  merchantId: string;
  id: string;
  requestStatus: PointEventApplicationStatusType | null;
};

/**
 * ポイントイベントの申請、承認、却下を切り替えるボタン
 */
export default function PointEventApplicationButton({
  merchantId,
  id,
  requestStatus,
}: Props) {
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const isMutating = isFetching || isPending;

  const { toast } = useToast();
  const router = useRouter();

  // 申請ボタンを押したときの処理
  async function onClickApplication() {
    setIsFetching(true);
    const result = await updatePointEventToApplicationStatusAction({
      merchantId,
      pointEventId: id,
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
            自治体が承認するとポイントイベントが公開され、QRコードが発行できます。
          </span>
        </div>
      </div>
    );
  }

  // 申請前または申請却下時
  if (requestStatus === "DRAFT" || requestStatus === "REJECTED") {
    return (
      <div className="flex max-w-md flex-col gap-2 rounded-md border bg-white p-6">
        <span className="text-sm">
          {requestStatus === "DRAFT"
            ? "ポイントイベントを公開するには、自治体の承認が必要です。"
            : "申請が却下されました。内容を修正し、再度申請してください。"}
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
}

"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import type { PointEventApplicationStatusType } from "@/db/schema/point.enum";
import { AlertCircle, CheckCircle, X } from "lucide-react";
import { updatePointEventToApprovalStatusAction } from "../_service/update-point-event-application-status-action";

type Props = {
  merchantId: string;
  id: string;
  requestStatus: PointEventApplicationStatusType | null;
  merchantName: string;
  readonly?: boolean;
};

/**
 * ポイントイベントの承認・却下するボタン
 */
export default function PointEventApplicationButton({
  merchantId,
  id,
  requestStatus,
  merchantName,
  readonly,
}: Props) {
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const isMutating = isFetching || isPending || readonly;

  const { toast } = useToast();
  const router = useRouter();

  // 申請ボタンを押したときの処理
  async function onClickApplication(
    applicationStatus: Exclude<
      PointEventApplicationStatusType,
      "DRAFT" | "PENDING"
    >,
  ) {
    setIsFetching(true);
    const result = await updatePointEventToApprovalStatusAction({
      merchantId,
      pointEventId: id,
      applicationStatus,
    });
    if (result.ok === true) {
      toast({
        title:
          applicationStatus === "APPROVED"
            ? "申請を承認しました"
            : "申請を却下しました",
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
      <div className="flex max-w-md flex-col gap-2 rounded-md border p-6">
        <div className="text-sm">
          {merchantName}
          が登録したポイントイベントです。内容を確認の上、承認してください。承認するとポイントイベントが公開されます。
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            className="gap-2"
            onClick={() => onClickApplication("APPROVED")}
            disabled={isMutating}
          >
            <CheckCircle className="size-4" />
            承認
          </Button>

          <Button
            variant="destructive"
            size="sm"
            className="gap-2"
            onClick={() => onClickApplication("REJECTED")}
            disabled={isMutating}
          >
            <X className="size-4" />
            却下
          </Button>
        </div>
      </div>
    );
  }

  // 申請却下時
  if (requestStatus === "REJECTED") {
    return (
      <div className="flex max-w-md gap-4 rounded-md border border-destructive p-4 text-destructive">
        <AlertCircle className="size-6 flex-shrink-0" />
        <div>
          {merchantName}
          が登録したポイントイベントを却下しました。再度申請があるまで、このポイントイベントは公開されません。
        </div>
      </div>
    );
  }
}

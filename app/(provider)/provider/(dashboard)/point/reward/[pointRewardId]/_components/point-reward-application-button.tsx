"use client";

import { useRouter } from "next/navigation";
import React from "react";

import DisplayWithLabel from "@/core/components/data-form/display-with-label";
import { Button } from "@/core/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/core/components/ui/dialog";
import { Textarea } from "@/core/components/ui/textarea";
import { useToast } from "@/core/components/ui/use-toast";
import type { PointRewardApplicationStatusType } from "@/db/schema/point.enum";
import { valibotResolver } from "@hookform/resolvers/valibot";
import { DialogTrigger } from "@radix-ui/react-dialog";
import { AlertCircle, CheckCircle, MessageSquareText, X } from "lucide-react";
import { useForm } from "react-hook-form";
import type { InferOutput } from "valibot";
import { approvePointRewardAction } from "../_service/approve-point-reward-action";
import { RejectPointRewardModel } from "../_service/models";
import { rejectPointRewardAction } from "../_service/reject-point-reward-action";

type Props = {
  merchantId: string;
  pointRewardId: string;
  merchantName: string;
  readonly?: boolean;
  rejectionReason: string | null;
  pointRewardApplicationStatus: PointRewardApplicationStatusType | null;
};

type RejectFormData = InferOutput<typeof RejectPointRewardModel>;

/**
 * ポイント交換商品の承認・却下するボタン
 */
export default function PointRewardApplicationButton({
  merchantId,
  pointRewardId,
  pointRewardApplicationStatus,
  merchantName,
  rejectionReason,
  readonly,
}: Props) {
  const [isPending, startTransition] = React.useTransition();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const isMutating = isFetching || isPending || readonly;

  // 却下フォームの設定
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RejectFormData>({
    defaultValues: {
      pointRewardId,
      merchantId,
      rejectionReason: undefined,
    },
    resolver: valibotResolver(RejectPointRewardModel),
  });

  const { toast } = useToast();
  const router = useRouter();

  // 承認ボタンを押したときの処理
  async function onClickApprove() {
    setIsFetching(true);
    const result = await approvePointRewardAction({
      merchantId,
      pointRewardId,
    });
    if (result.ok === true) {
      toast({
        title: "申請を承認しました",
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

  // 却下フォームの送信処理
  async function onSubmitReject(data: RejectFormData) {
    setIsFetching(true);
    const result = await rejectPointRewardAction({
      merchantId: data.merchantId,
      pointRewardId: data.pointRewardId,
      rejectionReason: data.rejectionReason,
    });

    if (result.ok === true) {
      toast({
        title: "申請を却下しました",
      });
      reset();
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
  if (pointRewardApplicationStatus === "APPROVED") {
    return null;
  }

  // 申請中
  if (pointRewardApplicationStatus === "PENDING") {
    return (
      <div className="flex max-w-md flex-col gap-2 rounded-md border p-6">
        <div className="text-sm">
          {merchantName}
          が登録したポイント交換商品です。内容を確認の上、承認してください。承認するとポイント交換商品が公開されます。
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            className="gap-2"
            onClick={onClickApprove}
            disabled={isMutating}
          >
            <CheckCircle className="size-4" />
            承認
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="destructive"
                size="sm"
                className="gap-2"
                disabled={isMutating}
              >
                <X className="size-4" />
                却下
              </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>却下理由を入力してください</DialogTitle>
                <DialogDescription>
                  入力した内容は加盟店に通知されます
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmitReject)}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <DisplayWithLabel
                      label={undefined}
                      name="rejectionReason"
                      error={errors.rejectionReason?.message}
                    >
                      <Textarea
                        placeholder="却下理由を入力してください"
                        disabled={isMutating}
                        className="min-h-[100px]"
                        {...register("rejectionReason")}
                      />
                    </DisplayWithLabel>
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline" disabled={isMutating}>
                      キャンセル
                    </Button>
                  </DialogClose>

                  <Button type="submit" disabled={isMutating}>
                    却下を通知する
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    );
  }

  // 申請却下時
  if (pointRewardApplicationStatus === "REJECTED") {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex max-w-md gap-4 rounded-md border border-destructive p-4 text-destructive">
          <AlertCircle className="size-6 flex-shrink-0" />
          <div>
            {merchantName}
            が登録したポイント交換商品を却下しました。再度申請があるまで、このポイント交換商品は公開されません。
          </div>
        </div>

        {rejectionReason ? (
          <div className="flex max-w-md gap-4 rounded-md border p-4">
            <MessageSquareText className="size-6 flex-shrink-0" />
            <div className="space-y-1">
              <div>却下理由</div>
              <p className="text-sm">{rejectionReason}</p>
            </div>
          </div>
        ) : null}
      </div>
    );
  }
}

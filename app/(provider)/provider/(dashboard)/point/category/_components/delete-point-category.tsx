"use client";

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
} from "@/core/components/ui/alert-dialog";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { deletePointCategoryAction } from "../_service/delete-point-category-action";
import type { ListPointCategoriesType } from "../_service/list-point-categories";

/**
 * ポイント種別を削除する。
 */
export default function DeletePointCategory(props: {
  data: ListPointCategoriesType[0];
  onClose: () => void;
}) {
  const data = props.data;
  const { toast } = useToast();
  const router = useRouter();
  const [isFetching, setIsFetching] = React.useState<boolean>();
  const [isPending, startTransition] = React.useTransition();

  const isMutating = isFetching || isPending;
  // 削除用のアラートダイアログ
  return (
    <AlertDialog open={!!data} onOpenChange={() => props.onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>項目を削除しますか？</AlertDialogTitle>
          <AlertDialogDescription>
            {data.name}
            をポイント種別から削除しますか？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>キャンセル</AlertDialogCancel>
          <AlertDialogAction
            disabled={isMutating}
            variant="destructive"
            onClick={async () => {
              setIsFetching(true);
              // 削除を確定する
              const result = await deletePointCategoryAction({
                id: data.id,
              });
              if (result.ok) {
                // 画面のリロード
                startTransition(() => {
                  router.refresh();
                });
              } else {
                // 送信に失敗したらエラーメッセージを表示する
                toast({
                  variant: "destructive",
                  title: result.cause.title,
                  description: result.cause.description,
                });
              }
              // ダイアログを削除する
              setIsFetching(false);
              props.onClose();
            }}
          >
            <ButtonLoader loading={isMutating} />
            削除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

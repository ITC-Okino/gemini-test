"use client";

import Subheader from "@/app/(store)/store/_components/sub-header";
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
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  title: string;
  dialogTitle: string;
  dialogDescription: React.ReactNode;
  cancelRedirectPath: string;
};

/**
 * 確認画面専用の Header コンポーネント。
 */
export function PaymentCPMConfirmHeader({
  title,
  dialogTitle,
  dialogDescription,
  cancelRedirectPath,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  // 中止ボタンを押したときにページを離れる
  function onConfirm() {
    router.replace(cancelRedirectPath);
  }

  return (
    <Subheader title={title} cancelButton={() => setIsOpen(true)}>
      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogTitle}</AlertDialogTitle>
            <AlertDialogDescription>{dialogDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={(e) => {
                e.preventDefault();
                onConfirm();
              }}
            >
              中止する
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Subheader>
  );
}

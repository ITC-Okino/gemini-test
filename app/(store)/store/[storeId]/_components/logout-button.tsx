"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/core/components/ui/alert-dialog";
import { Button } from "@/core/components/ui/button";
import { ButtonLoader } from "@/core/components/ui/button-loader";
import { useToast } from "@/core/components/ui/use-toast";
import { useSignOut } from "@/core/lib/auth/utils/sign-out";
import { LogOut } from "lucide-react";

/**
 * ログアウトボタン
 */
export default function LogoutButton() {
  const { toast } = useToast();
  // サインアウト
  const { execute: signOut, isExecuting: isSignOuting } = useSignOut();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          className="my-3 flex items-center gap-2 px-8"
          variant="destructive"
          size="lg"
          disabled={isSignOuting}
        >
          <LogOut className="size-4" />
          <span className="w-full">ログアウト</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>ログアウトしますか？</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>キャンセル</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              signOut();
              toast({
                title: "ログアウトしました",
              });
            }}
          >
            {isSignOuting && <ButtonLoader loading={isSignOuting} />}
            ログアウトする
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

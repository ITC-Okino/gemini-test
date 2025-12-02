"use client";

import { Button } from "@/core/components/ui/button";
import { useSignOut } from "@/core/lib/auth/utils/sign-out";
import { LogOut } from "lucide-react";

/**
 * ログアウトボタン
 */
export default function LogoutButton() {
  // サインアウト
  const { execute: signOut, isExecuting: isSignOuting } = useSignOut();

  return (
    <Button
      className="my-3 flex items-center gap-2 px-8"
      variant="destructive"
      size="lg"
      disabled={isSignOuting}
      onClick={signOut}
    >
      <LogOut className="size-4" />
      <span className="w-full">ログアウト</span>
    </Button>
  );
}

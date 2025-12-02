import { useToast } from "@/core/components/ui/use-toast";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { authClient } from "../client";

/**
 * サインアウトを実行するフック。
 */
export function useSignOut() {
  const router = useRouter();
  const { toast } = useToast();
  const [isExecuting, startTransition] = useTransition();

  function execute() {
    startTransition(async () => {
      try {
        // サインアウトを実行
        await authClient.signOut({}, { throw: true });

        // ページをリロード
        router.refresh();

        // エラー時の処理
      } catch {
        toast({
          variant: "destructive",
          title: "サインアウトに失敗しました。",
        });
      }
    });
  }

  return {
    execute,
    isExecuting,
  };
}

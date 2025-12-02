"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { grantManualPointAction } from "../_service/grant-manual-point-action";

export default function ManualPointGrantButton({
  pointEventId,
  userAccountId,
}: {
  pointEventId: string;
  userAccountId: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [isGiving, startGiving] = useTransition();

  /**
   * ポイント付与
   */
  function grant() {
    if (isGiving) return;

    startGiving(async () => {
      try {
        const result = await grantManualPointAction({
          pointEventId: pointEventId,
          userAccountId: userAccountId,
        });

        if (!result.ok || !result.data.isSuccess) {
          throw new Error();
        }

        toast({ title: "ポイント付与に成功しました" });
        router.replace(`/provider/point/event/${pointEventId}/history`);

        // ↓ ポイント付与に失敗した場合、トーストを表示する
      } catch {
        toast({
          title: "ポイント付与に失敗しました",
          variant: "destructive",
        });
      }
    });
  }

  return (
    <Button size="sm" onClick={grant} disabled={isGiving}>
      ポイントを付与
    </Button>
  );
}

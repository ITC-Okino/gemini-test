"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { getUserAccountCardInfoAction } from "../_service/get-user-account-card-info";

type Props = {
  // 利用者アカウントID
  userAccountId: string;
};

/**
 * [概要]
 * 利用者のカードID・PINを表示するボタン
 */
export default function CardInfoDisplayButton({ userAccountId }: Props) {
  const { toast } = useToast();

  // ローディング中かどうか
  const [isLoading, setIsLoading] = useState(false);

  // カード情報
  const [cardInfo, setCardInfo] = useState<{
    cardNo: string;
    pinCode: string;
  } | null>(null);

  /**
   * [概要]
   * カードID・PINを取得し、表示・非表示を切り替える
   */
  async function handleShowCardInfo() {
    // 既に表示されている場合は非表示にする
    if (cardInfo) {
      return setCardInfo(null);
    }

    // ローディング中の場合は何もしない
    if (isLoading) return;

    try {
      setIsLoading(true);
      const result = await getUserAccountCardInfoAction({ userAccountId });

      if (result.ok) {
        setCardInfo(result.data);
      }
    } catch (err) {
      toast({
        title: "カード情報の取得に失敗しました。",
        description:
          err instanceof Error
            ? err.message
            : "カード情報の取得に失敗しました。",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <Button
        onClick={handleShowCardInfo}
        disabled={isLoading}
        variant="outline"
        className="flex items-center gap-2"
      >
        {isLoading ? (
          "読み込み中..."
        ) : cardInfo ? (
          <>
            <EyeOff className="size-4" />
            カードID・PINを非表示
          </>
        ) : (
          <>
            <Eye className="size-4" />
            カードID・PINを表示
          </>
        )}
      </Button>

      {cardInfo && (
        <>
          <div className="space-y-2.5">
            <div className="font-semibold">カードID</div>
            <p className="">{cardInfo.cardNo}</p>
          </div>
          <div className="space-y-2.5">
            <div className="font-semibold">PIN</div>
            <p className="">{cardInfo.pinCode}</p>
          </div>
        </>
      )}
    </div>
  );
}

import { buttonVariants } from "@/core/components/ui/button";
import Link from "next/link";

type Props = {
  storeId: string;
};

/**
 * [概要]
 * 一覧へ戻るボタン
 */
export function BackToListButton({ storeId }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <Link
        href={`/store/${storeId}/payment/point-reward-usage-history`}
        className={buttonVariants({
          variant: "outline",
          size: "lg",
          className: "font-semibold",
        })}
        prefetch={false}
      >
        一覧へ戻る
      </Link>
    </div>
  );
}

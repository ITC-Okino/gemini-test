import { Store } from "lucide-react";
import Link from "next/link";

/**
 * チャージできるお店を探すリンク。
 */
export function PaymentChargeStoreLink() {
  return (
    <Link
      className="flex w-full items-center gap-3 rounded-xl border bg-background px-4 py-6 font-bold"
      href="/stores/map"
      prefetch={false}
    >
      <Store className="size-6 text-primary" />
      チャージできるお店を探す
    </Link>
  );
}

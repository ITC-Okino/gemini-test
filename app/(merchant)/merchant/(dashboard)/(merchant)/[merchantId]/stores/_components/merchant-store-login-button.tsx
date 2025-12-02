"use client";

import { buttonVariants } from "@/core/components/ui/button";
import { cn } from "@/core/lib/utils";
import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";

export default function MerchantStoreLoginButton() {
  return (
    <Link
      href="/store/login"
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ size: "sm" }))}
      prefetch={false}
    >
      店舗アプリにログイン
      <ExternalLinkIcon className="ml-1 inline-block h-4 w-4" />
    </Link>
  );
}

"use client";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";
import { usePathname, useRouter } from "next/navigation";

type Props = {
  merchantId: string;
  merchantCouponId: string;
};

export default function MerchantCouponTab({
  merchantId,
  merchantCouponId,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const isHistory = pathname.endsWith("/history");
  const value = isHistory ? "history" : "edit";

  return (
    <Tabs
      value={value}
      onValueChange={(value) => {
        if (value === "history") {
          router.replace(
            `/merchant/${merchantId}/coupons/${merchantCouponId}/history`,
          );
        } else {
          router.replace(`/merchant/${merchantId}/coupons/${merchantCouponId}`);
        }
      }}
    >
      <TabsList>
        <TabsTrigger value="edit">クーポン情報</TabsTrigger>
        <TabsTrigger value="history">利用履歴</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

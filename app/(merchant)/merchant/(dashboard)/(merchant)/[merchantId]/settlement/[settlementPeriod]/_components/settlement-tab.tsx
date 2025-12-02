"use client";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";
import { usePathname, useRouter } from "next/navigation";

type Props = {
  merchantId: string;
  settlementPeriod: string;
};

export default function SettlementTab({ merchantId, settlementPeriod }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const isStores = pathname.endsWith("/stores");

  const value = isStores ? "stores" : "merchants";

  return (
    <Tabs
      value={value}
      onValueChange={(value) => {
        if (value === "merchants") {
          router.replace(
            `/merchant/${merchantId}/settlement/${settlementPeriod}`,
          );
        } else if (value === "stores") {
          router.replace(
            `/merchant/${merchantId}/settlement/${settlementPeriod}/stores`,
          );
        }
      }}
    >
      <TabsList>
        <TabsTrigger value="merchants">加盟店別</TabsTrigger>
        <TabsTrigger value="stores">店舗別</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

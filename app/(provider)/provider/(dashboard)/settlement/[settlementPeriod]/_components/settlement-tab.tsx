"use client";

import { Tabs, TabsList, TabsTrigger } from "@/core/components/ui/tabs";
import { usePathname, useRouter } from "next/navigation";

type Props = {
  settlementPeriod: string;
};

export default function SettlementTab({ settlementPeriod }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const isMerchants = pathname.endsWith("/merchants");

  const value = isMerchants ? "merchants" : "stores";

  return (
    <Tabs
      value={value}
      onValueChange={(value) => {
        if (value === "merchants") {
          router.replace(`/provider/settlement/${settlementPeriod}/merchants`);
        } else if (value === "stores") {
          router.replace(`/provider/settlement/${settlementPeriod}/stores`);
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

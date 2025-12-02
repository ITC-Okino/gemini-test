"use client";
import type { MerchantStoreGenreType } from "@/db/schema/merchant.enum";
import { useState } from "react";
import { PointRewardCouponApplyButton } from "./point-reward-coupon-apply-button";
import { StoreSelector } from "./store-selector";

type Props = {
  paymentOrderId: string;
  stores: {
    id: string;
    name: string;
    genre: MerchantStoreGenreType;
  }[];
};

/**
 * 店舗選択コンポーネントのラッパー
 */
export function StoreSelectorWrapper({ paymentOrderId, stores }: Props) {
  const [selectedStore, setSelectedStore] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleBoxSelectionChange = (
    selectedStore: {
      id: string;
      name: string;
    } | null,
  ) => {
    setSelectedStore(selectedStore);
  };

  return (
    <div className="relative flex flex-col gap-2 px-4">
      <StoreSelector
        stores={stores}
        onSelectionChange={handleBoxSelectionChange}
      />

      <PointRewardCouponApplyButton
        paymentOrderId={paymentOrderId}
        selectedStore={selectedStore}
      />
    </div>
  );
}

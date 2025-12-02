import type { PointRewardCategory } from "@/db/schema/point.enum";

/**
 * ポイント交換商品の注文IDを取得する
 */
export function getRewardCount(
  category: PointRewardCategory,
  payment: {
    shipment?: { count: number } | null;
    donation?: { count: number } | null;
  },
) {
  switch (category) {
    case "PRODUCT":
      return payment.shipment?.count;

    case "DONATION":
      return payment.donation?.count;
  }
}

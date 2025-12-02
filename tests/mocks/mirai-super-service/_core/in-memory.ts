import { isTest } from "@/core/lib/utils/process";

export interface InMemoryCard {
  basic: number;
  bonus: number;
  coupon: number;
  point: number;
}

export interface InMemoryCardToken extends InMemoryCard {
  cardNo: string;
}

export const cardStorageInMemory = new Map<string, InMemoryCard>();

export function addItemCardStorageInMemory(cardNo: string) {
  const value: InMemoryCard = isTest
    ? {
        basic: 0,
        bonus: 0,
        coupon: 0,
        point: 0,
      }
    : {
        basic: Number(process.env.DEV_CARD_INITIAL_VALUE_BALANCE) || 0,
        bonus: Number(process.env.DEV_CARD_INITIAL_BONUS_BALANCE) || 0,
        coupon: Number(process.env.DEV_CARD_INITIAL_COUPON_BALANCE) || 0,
        point: Number(process.env.DEV_CARD_INITIAL_POINT_BALANCE) || 0,
      };

  // biome-ignore lint/style/noNonNullAssertion: <explanation>
  return cardStorageInMemory.set(cardNo, value).get(cardNo)!;
}

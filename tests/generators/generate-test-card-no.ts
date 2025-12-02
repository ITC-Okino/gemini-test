import { randCreditCardNumber } from "@ngneat/falso";

/**
 * 16桁のランダムなカード番号を生成する。
 */
export function generateTestCardNo() {
  return randCreditCardNumber({ brand: "Visa" }).replace(/ /g, "");
}

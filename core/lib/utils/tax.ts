import { truncateNumber } from "./number";

/**
 * 税抜金額から、消費税、税込金額を計算する
 *
 * @param amount
 * @returns
 */
export function calcTax(amount: number) {
  // 引数がゼロで渡されたときには、すべての戻り値もゼロを返す
  if (amount === 0) {
    return {
      amountExcludeTax: 0,
      tax: 0,
      amountIncludeTax: 0,
    };
  }

  // 消費税率10%で、税額、税込金額を計算する
  const tax = truncateNumber(amount * 0.1);
  const amountIncludeTax = amount + tax;
  return {
    amountExcludeTax: amount,
    tax,
    amountIncludeTax,
  };
}

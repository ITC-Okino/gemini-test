import { generateTestCardNo } from "./generate-test-card-no";
import { generateTestCardToken } from "./generate-test-card-token";

/**
 * 16桁のランダムなカード番号と24桁のトークンを生成する。
 */
export function generateTestCardNoWithToken() {
  const cardNo = generateTestCardNo(); // 16桁
  const cardToken = cardNo + generateTestCardToken().slice(0, 8); // 16 + 8 = 24桁
  return { cardNo, cardToken };
}

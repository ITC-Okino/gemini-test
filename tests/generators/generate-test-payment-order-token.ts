import { db, paymentOrderTokens } from "@/db";
import { seed } from "@ngneat/falso";
import { generateTestCardNo } from "./generate-test-card-no";
import { generateTestCardToken } from "./generate-test-card-token";

/**
 * テスト用の支払い注文トークンデータを生成する関数のパラメーター
 */
export interface GenerateTestPaymentOrderTokenProps {
  seed?: string;
  paymentOrderId: string;
  cardNo?: string;
  cardToken?: string;
  shouldUsePoint?: boolean;
}

/**
 * テスト用の支払い注文トークンデータを生成する。
 */
export async function generateTestPaymentOrderToken(
  props: GenerateTestPaymentOrderTokenProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(paymentOrderTokens)
    .values({
      paymentOrderId: props.paymentOrderId,
      cardNo: props.cardNo || generateTestCardNo(),
      cardToken: props.cardToken || generateTestCardToken(),
      shouldUsePoint: props.shouldUsePoint,
    })
    .returning()
    .get();
}

/**
 * テスト用の支払い注文トークンデータを複数作成する。
 */
export async function generateTestPaymentOrderTokens(
  length: number,
  props: (index: number) => GenerateTestPaymentOrderTokenProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPaymentOrderToken(props(index)),
    ),
  );
}

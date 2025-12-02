import { db, paymentOrders } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用の支払い注文データを生成する関数のパラメーター
 */
export interface GenerateTestPaymentOrderProps {
  seed?: string;
  createdAt?: Date;
  userAccountId: string;
}

/**
 * テスト用の支払い注文データを生成する。
 */
export async function generateTestPaymentOrder(
  props: GenerateTestPaymentOrderProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(paymentOrders)
    .values({
      userAccountId: props.userAccountId,
      createdAt: props.createdAt,
    })
    .returning()
    .get();
}

/**
 * テスト用の支払い注文データを複数作成する。
 */
export async function generateTestPaymentOrders(
  length: number,
  props: (index: number) => GenerateTestPaymentOrderProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPaymentOrder(props(index)),
    ),
  );
}

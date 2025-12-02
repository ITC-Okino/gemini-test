import { db } from "@/db";
import { providerCardStocks } from "@/db/schema/provider";
import { seed } from "@ngneat/falso";
import { generateTestCardNo } from "./generate-test-card-no";
import { generateTestCardPin } from "./generate-test-card-pin";

/**
 * テスト用のカードを生成する関数のプロパティ。
 */
export type GenerateTestCardProps = {
  seed?: string;
  cardNo?: string;
  pinCode?: string;
  activated?: boolean;
  invalid?: boolean;
};

/**
 * テスト用のカードを生成する関数。
 */
export async function generateTestCard(props: GenerateTestCardProps = {}) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(providerCardStocks)
    .values({
      cardNo: props.cardNo || generateTestCardNo(),
      pinCode: props.pinCode || generateTestCardPin(),
      activated: props.activated || false,
      invalid: props.invalid || false,
    })
    .returning()
    .get();
}

/**
 * テスト用のカードを複数生成する関数。
 */
export async function generateTestCards(
  length: number,
  props: GenerateTestCardProps,
) {
  return Promise.all(Array.from({ length }, () => generateTestCard(props)));
}

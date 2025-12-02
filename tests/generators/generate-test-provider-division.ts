import { getId } from "@/core/lib/utils/id";
import { db, providerDivisions } from "@/db";
import { randCompanyName, seed } from "@ngneat/falso";

/**
 * テスト用の自治体部門データを生成する関数のパラメーター
 */
export interface GenerateTestProviderDivisionProps {
  seed?: string;
  name?: string;
  customId?: string;
  signature?: string;
}

/**
 * テスト用の自治体部門データの型
 */
export type TestProviderDivision = Awaited<
  ReturnType<typeof generateTestProviderDivision>
>;

/**
 * テスト用の自治体部門データを生成する
 */
export async function generateTestProviderDivision(
  props: GenerateTestProviderDivisionProps = {},
) {
  // Seed が指定されている場合、乱数を生成する
  if (props.seed) {
    seed(props.seed);
  }

  const name = props.name || randCompanyName(); // 会社名で代用
  const customId = props.customId || getId();
  const signature = props.signature || "テスト署名";

  // テスト用の自治体部門を作成
  const [division] = await db
    .insert(providerDivisions)
    .values({
      customId,
      name,
      signature,
    })
    .returning();

  return division;
}

/**
 * テスト用の自治体部門データを複数生成する関数のパラメーター
 */
export interface GenerateTestProviderDivisionsProps
  extends Omit<
    GenerateTestProviderDivisionProps,
    "name" | "customId" | "signature"
  > {
  count: number;
  name?: (index: number) => string;
  customId?: (index: number) => string;
  signature?: (index: number) => string;
}

/**
 * テスト用の自治体部門データを複数生成する
 */
export async function generateTestProviderDivisions(
  props: GenerateTestProviderDivisionsProps,
) {
  return Promise.all(
    Array.from({ length: props.count }).map((_, index) =>
      generateTestProviderDivision({
        ...props,
        name: props.name?.(index),
        customId: props.customId?.(index),
        signature: props.signature?.(index),
      }),
    ),
  );
}

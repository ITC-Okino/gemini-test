import { db, pointRewardOPGiftCardStocks } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用のOPギフトコード在庫データを生成する関数のパラメーター
 */
export interface GenerateTestOPGiftCardStockProps {
  seed?: string;
  giftCode?: string;
  pointRewardId: string;
  point?: number;
  activated?: boolean;
  activatedAt?: Date;
  deleted?: boolean;
}

/**
 * テスト用のOPギフトコード在庫データを生成する。
 */
export async function generateTestOPGiftCardStock(
  props: GenerateTestOPGiftCardStockProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(pointRewardOPGiftCardStocks)
    .values({
      giftCode:
        props.giftCode ||
        `TEST${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      pointRewardId: props.pointRewardId,
      point: props.point,
      activated: props.activated || false,
      activatedAt: props.activatedAt,
      deleted: props.deleted || false,
    })
    .returning()
    .get();
}

/**
 * テスト用のOPギフトコード在庫データを複数作成する。
 */
export async function generateTestOPGiftCardStocks(
  length: number,
  props: (index: number) => GenerateTestOPGiftCardStockProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestOPGiftCardStock(props(index)),
    ),
  );
}

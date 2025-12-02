import { opGiftConfig } from "@/app/_config/op-gift/config";
import { db, pointRewardOPGift } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用のOPギフト実績データを生成する関数のパラメーター
 */
export interface GenerateTestOPGiftProps {
  seed?: string;
  pointRewardId: string;
  giftCode?: string;
  expiresAt?: Date;
  expirationLabel?: string;
}

/**
 * テスト用のOPギフト実績データを生成する。
 */
export async function generateTestOPGift(props: GenerateTestOPGiftProps) {
  if (props.seed) {
    seed(props.seed);
  }

  const now = new Date();
  const defaultExpiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30日後

  return db
    .insert(pointRewardOPGift)
    .values({
      pointRewardId: props.pointRewardId,
      giftCode:
        props.giftCode ||
        `TEST${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      expiresAt: props.expiresAt || defaultExpiresAt,
      expirationLabel: props.expirationLabel || opGiftConfig.expirationLabel,
    })
    .returning()
    .get();
}

/**
 * テスト用のOPギフト実績データを複数作成する。
 */
export async function generateTestOPGifts(
  length: number,
  props: (index: number) => GenerateTestOPGiftProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) => generateTestOPGift(props(index))),
  );
}

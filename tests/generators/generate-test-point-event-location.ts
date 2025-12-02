import { db, pointEventLocations } from "@/db";
import { seed } from "@ngneat/falso";

/**
 * テスト用のポイントイベント位置情報データを生成する関数のパラメーター
 */
export interface GenerateTestPointEventLocationProps {
  seed?: string;
  pointEventId: string;
  latitude?: number;
  longitude?: number;
}

/**
 * テスト用のポイントイベント位置情報データを生成する。
 */
export async function generateTestPointEventLocation(
  props: GenerateTestPointEventLocationProps,
) {
  if (props.seed) {
    seed(props.seed);
  }

  return db
    .insert(pointEventLocations)
    .values({
      pointEventId: props.pointEventId,
      latitude: props.latitude,
      longitude: props.longitude,
    })
    .returning()
    .get();
}

/**
 * テスト用のポイントイベント位置情報データを複数作成する。
 */
export async function generateTestPointEventLocations(
  length: number,
  props: (index: number) => GenerateTestPointEventLocationProps,
) {
  return Promise.all(
    Array.from({ length }).map((_, index) =>
      generateTestPointEventLocation(props(index)),
    ),
  );
}

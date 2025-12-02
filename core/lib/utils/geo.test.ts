import { describe, expect, it } from "vitest";
import {
  type Location,
  calculateDistanceBetweenTwoPoints,
  isWithinRadius,
} from "./geo";

describe("distance.ts", () => {
  // テストに使う座標を定義
  const sampleLocation: Location = {
    latitude: 40.0,
    longitude: 80.0,
  };

  // 東京駅の座標（Google Map を使用）
  const tokyoStation: Location = {
    latitude: 35.68144822799554,
    longitude: 139.76641737070636,
  };

  // 新宿駅の座標（Google Map を使用）
  const shinjukuStation: Location = {
    latitude: 35.69043278428629,
    longitude: 139.70064554765702,
  };

  // 東京駅と新宿駅の距離はおおよそ 6.02km
  describe("distanceBetweenTwoPoints", () => {
    it("同じ座標の場合、距離が 0 に近いこと", () => {
      const distance = calculateDistanceBetweenTwoPoints(
        sampleLocation,
        sampleLocation,
      );
      expect(distance).toBeCloseTo(0, 6); // 小数点以下6桁ほど比較
    });

    it("東京駅～新宿駅の距離が標準半径(6371 km)の場合、6～7km程度となること", () => {
      const distance = calculateDistanceBetweenTwoPoints(
        tokyoStation,
        shinjukuStation,
        { earthRadius: "standard" },
      );

      // 実際には ~6.02km 前後 (計算方法や小数点誤差で変動)
      expect(distance).toBeGreaterThan(6);
      expect(distance).toBeLessThan(7);
    });

    it("WGS84 の赤道半径を使用した場合でも、6～7km程度となること", () => {
      const distance = calculateDistanceBetweenTwoPoints(
        tokyoStation,
        shinjukuStation,
        { earthRadius: "WGS84_equatorial" },
      );
      expect(distance).toBeGreaterThan(6);
      expect(distance).toBeLessThan(7);
    });

    it("カスタムの地球半径（例: 6372 km）を指定できること", () => {
      const distance = calculateDistanceBetweenTwoPoints(
        tokyoStation,
        shinjukuStation,
        { earthRadius: 6372 },
      );
      // 6371 よりわずかに大きいだけなので、だいたい同じ 6～7km
      expect(distance).toBeGreaterThan(6);
      expect(distance).toBeLessThan(7);
    });
  });

  describe("isWithinRadius", () => {
    it("同じ座標の場合、どんな半径でも true になること", () => {
      const within = isWithinRadius(sampleLocation, sampleLocation, {
        radius: 0.0001,
      });
      expect(within).toBe(true);
    });

    it("東京駅～新宿駅が半径 3km 以内かどうか", () => {
      // 実際には 6.02km 程度あるので 3km 内には入らない
      const within3km = isWithinRadius(tokyoStation, shinjukuStation, {
        radius: 3,
      });
      expect(within3km).toBe(false);
    });

    it("東京駅～新宿駅が半径 6km 以内かどうか", () => {
      // おおよそ 6.02km 程度なので、6.2km なら true になる可能性が高い
      const within6km = isWithinRadius(tokyoStation, shinjukuStation, {
        radius: 6.2,
      });
      expect(within6km).toBe(true);
    });

    it("地球半径を WGS84_equatorial にした場合でも正常に判定が行われること", () => {
      // おおよそ 6.02km 程度なので、6.2km なら true になる可能性が高い
      const within6kmWgs84 = isWithinRadius(tokyoStation, shinjukuStation, {
        radius: 6.2,
        earthRadius: "WGS84_equatorial",
      });
      expect(within6kmWgs84).toBe(true);
    });
  });
});

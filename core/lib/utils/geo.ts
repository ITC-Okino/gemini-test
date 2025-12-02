/**
 * 座標を表す型
 */
export type Location = {
  /** 緯度 */
  latitude: number;

  /** 経度 */
  longitude: number;
};

/**
 * 地球の半径を文字列リテラルまたは数値で指定するための型
 *
 * - "standard":         平均半径としてよく使われる 6371 km
 * - "WGS84_equatorial": WGS84 の赤道半径 6378.137 km
 * - "WGS84_polar":      WGS84 の極半径 6356.752 km
 * - number:             任意の数値を指定可能
 */
export type EarthRadiusOption =
  | "standard"
  | "WGS84_equatorial"
  | "WGS84_polar"
  | number;

/**
 * 距離計算のオプションを表す型
 */
export interface DistanceOptions {
  /**
   * 地球の半径を文字列または数値で指定
   * @default "standard"
   */
  earthRadius?: EarthRadiusOption;
}

/**
 * 文字列リテラルが指定された場合に対応した地球半径 (km) を返す
 */
function getEarthRadiusValue(option: EarthRadiusOption): number {
  switch (option) {
    case "standard":
      return 6371;

    case "WGS84_equatorial":
      return 6378.137;

    case "WGS84_polar":
      return 6356.752;

    default:
      return option;
  }
}

/**
 * 2地点（緯度・経度）の距離を計算する関数
 *
 * @param from    始点の座標
 * @param to      終点の座標
 * @param options オプション（地球の半径など）
 * @returns       2地点間の距離 (km)
 */
export function calculateDistanceBetweenTwoPoints(
  from: Location,
  to: Location,
  options: DistanceOptions = {},
) {
  // 地球の半径 (km)
  const earthRadius = getEarthRadiusValue(options.earthRadius || "standard");

  // 度→ラジアン変換係数
  const toRad = Math.PI / 180;

  // Δ緯度, Δ経度（ラジアン）
  const dLat = (to.latitude - from.latitude) * toRad;
  const dLng = (to.longitude - from.longitude) * toRad;

  // ハバーシンの公式
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(from.latitude * toRad) *
      Math.cos(to.latitude * toRad) *
      Math.sin(dLng / 2) ** 2;

  // 2点間の距離
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  // 2点間の距離 (km)
  return earthRadius * c;
}

/**
 * 半径判定のオプションを表す型
 */
export interface WithinRadiusOptions extends DistanceOptions {
  /**
   * 判定したい半径 (単位: km)
   * @default 1
   */
  radius: number;
}

/**
 * 2地点（緯度・経度）の距離が指定した半径内にあるかを判定する関数
 *
 * @param from    始点の座標
 * @param to      終点の座標
 * @param options オプション（半径や地球の半径など）
 * @returns       2地点が指定した半径内にある場合 true, それ以外は false
 */
export function isWithinRadius(
  center: Location,
  target: Location,
  options: WithinRadiusOptions,
) {
  return (
    calculateDistanceBetweenTwoPoints(center, target, options) <= options.radius
  );
}

/**
 * 位置情報を取得する関数
 *
 * @param options オプション
 * @returns       位置情報
 */
export function getGeolocationCurrentPosition(options?: PositionOptions) {
  return new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

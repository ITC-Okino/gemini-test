import { loadEnvConfig } from "@next/env";

// mswのセットアップ
import { beforeAll } from "vitest";
import { mockMapPosition } from "./mocks/mock-map-position";

/**
 * Vitest実行時に.envファイルを読み込む
 */
loadEnvConfig(process.cwd());

/**
 * テスト実行前に実行される処理
 */
beforeAll(async () => {
  // FormMapPositionコンポーネントをモック化する。テストで読み込むとエラーになるため。
  mockMapPosition();
});

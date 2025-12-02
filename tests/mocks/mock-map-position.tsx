import { vi } from "vitest";

// FormMapPositionコンポーネントをモック化する。テストで読み込むとエラーになるため。
export function mockMapPosition() {
  vi.mock("@/core/components/data-form/forms/form-map-position", () => ({
    default: () => <div data-testid="mock-map-position">Map Position Mock</div>,
  }));
}

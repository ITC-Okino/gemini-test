import * as useRouter from "next/navigation";
import { type Mock, vi } from "vitest";

/**
 * useRouterをモック化する
 */
export default function mockUseRouter(props?: {
  refresh?: Mock;
  push?: Mock;
  replace?: Mock;
  prefetch?: Mock;
  back?: Mock;
  forward?: Mock;
}) {
  return vi.spyOn(useRouter, "useRouter").mockImplementation(() => ({
    refresh: props?.refresh || vi.fn(),
    push: props?.push || vi.fn(),
    replace: props?.replace || vi.fn(),
    prefetch: props?.prefetch || vi.fn(),
    back: props?.back || vi.fn(),
    forward: props?.forward || vi.fn(),
  }));
}

import type { PropsWithChildren } from "react";

/**
 * 一般利用者向けのカラーテーマを設定
 */
export default async function StoreLayout({ children }: PropsWithChildren) {
  return <div className="flex w-full flex-1 flex-col">{children}</div>;
}

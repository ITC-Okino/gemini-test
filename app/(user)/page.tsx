import { redirect } from "next/navigation";

/**
 * トップページ。homeへリダイレクト
 */
export default async function RootPage() {
  // 正しいユーザーであればhomeにリダイレクトする。
  redirect("/home");
}

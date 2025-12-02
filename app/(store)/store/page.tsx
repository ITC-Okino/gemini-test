import { ChevronRight } from "lucide-react";
import { redirect } from "next/navigation";
import { getStoresUserAccess } from "./(auth)/_services/get-stores-user-access";
import Header from "./_components/header";

/**
 * [概要]
 * 店舗トップページ。
 *
 * [詳細]
 * ログインしているユーザーに紐づく店舗一覧を表示し、クリック・タップで遷移できる。
 *
 * [補足]
 * 店舗にログインできるのは店舗担当者と加盟店管理者のみ。
 *
 * 今回の取得順序では、加盟店管理者だったとき店舗担当者からの店舗一覧は検索しないが、これは問題ない。
 * なぜなら、１つのアカウントは複数の加盟店管理者になることはできず、かつ、複数の店舗担当者になれるのは１つの加盟店のみであるため。
 */
export default async function Page() {
  // 権限が存在しない場合はログイン画面にリダイレクト
  const user = await getStoresUserAccess();
  if (!user) redirect("/store/login");

  // ユーザーに紐づく店舗一覧
  const stores = user.stores;

  // 店舗が1つの場合はその店舗にリダイレクト
  if (stores.length === 1) {
    const store = stores[0];
    redirect(`/store/${store.id}`);
  }

  return (
    <div className="h-screen w-full">
      <Header />

      <p className="my-5 text-center">ログイン先を選択してください</p>
      <div className="mx-auto grid max-w-lg items-center gap-4 px-5">
        {stores.map((store) => (
          <a
            key={store.id}
            href={`/store/${store.id}`}
            className="flex items-center justify-between rounded-xl border bg-white p-4 font-bold hover:bg-gray-50"
          >
            {store.name}
            <ChevronRight className="size-4 text-muted-foreground" />
          </a>
        ))}
      </div>
    </div>
  );
}

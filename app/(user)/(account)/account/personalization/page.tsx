import { RegistrationHeader } from "@/app/(user)/_components/registration-header";
import { getUserWithAccount } from "@/app/(user)/_service/provider/get-user-with-account";
import { DashboardShell } from "@/core/components/shell";
import { redirect } from "next/navigation";
import { getProviderArea } from "../../../_service/account/get-provider-area";
import { getProviderInterestedGenre } from "../../../_service/account/get-user-interested-genre";
import PersonalizationForm from "../_components/personalization-form";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{
    /** 処理完了後にリダイレクトするパス */
    from?: string;
  }>;
};

/**
 * [概要]
 * 利用者の個人情報登録ページ
 */
export default async function PersonalizationPage(props: Props) {
  const searchParams = await props.searchParams;

  // ユーザー情報の取得
  const user = await getUserWithAccount();

  // 未ログイン、もしくは、個人情報が登録済みの場合は /select にリダイレクト
  if (!user || !user.userAccount || user?.userAccount.userPersonalization) {
    const params = new URLSearchParams(searchParams).toString();
    return redirect(`/select${params ? `?${params}` : ""}`);
  }

  // 個人情報が未登録の場合は個人情報登録
  const [providerAreas, providerInterestedGenres] = await Promise.all([
    // 自治体のエリア一覧を取得
    getProviderArea(),

    // 自治体の興味があるジャンル一覧を取得
    getProviderInterestedGenre(),
  ]);

  return (
    <DashboardShell className="gap-0">
      {/* ヘッダー */}
      <RegistrationHeader title="新規会員登録完了" />

      <div className="space-y-10 p-4">
        {/* 説明 */}
        <p className="text-sm">
          新規会員登録ありがとうございます。
          <br />
          最適な情報をお届けするために、あなたについて教えてください。
        </p>
        {/* フォーム */}
        <PersonalizationForm
          mode="create"
          areas={providerAreas}
          interestedGenres={providerInterestedGenres}
          routeTo={searchParams.from}
        />
      </div>
    </DashboardShell>
  );
}

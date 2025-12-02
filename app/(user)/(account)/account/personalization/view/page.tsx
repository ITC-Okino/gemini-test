import Subheader from "@/app/(user)/_components/subheader";
import { getProviderArea } from "@/app/(user)/_service/account/get-provider-area";
import { getProviderInterestedGenre } from "@/app/(user)/_service/account/get-user-interested-genre";
import { getUserPersonalization } from "@/app/(user)/_service/account/get-user-personalization";
import { isUserCancelScheduled } from "@/app/(user)/_service/account/is-user-cancel-scheduled";
import { DashboardShell } from "@/core/components/shell";
import { Alert, AlertTitle } from "@/core/components/ui/alert";
import { AlertCircle } from "lucide-react";
import PersonalizationForm from "../../_components/personalization-form";

export const dynamic = "force-dynamic";

/**
 * [概要]
 * 利用者の個人情報の表示、更新ページ
 */
export default async function PersonalizationViewPage() {
  const [userPersonalization, isCancelScheduled] = await Promise.all([
    // ユーザーのパーソナル情報の取得
    getUserPersonalization(),

    // 退会予定かどうか
    isUserCancelScheduled(),
  ]);

  // 自治体のエリア一覧を取得
  const providerAreas = getProviderArea();

  // 自治体の興味があるジャンル一覧を取得
  const providerInterestedGenres = getProviderInterestedGenre();

  return (
    <DashboardShell className="gap-4">
      {/** ヘッダー */}
      <Subheader title="パーソナル情報" backButton />

      <div className="flex flex-col gap-6 px-4">
        {/* 退会手続き予定アラート */}
        {isCancelScheduled && (
          <Alert className="flex p-4" variant="fill-destructive">
            <AlertCircle className="size-6" />
            <AlertTitle className="mb-0 ml-2 leading-6">
              退会済みのため編集できません
            </AlertTitle>
          </Alert>
        )}

        {/* パーソナル情報のフォーム */}
        <PersonalizationForm
          mode={isCancelScheduled ? "display" : "edit"}
          data={userPersonalization}
          areas={providerAreas}
          interestedGenres={providerInterestedGenres}
          readOnly={isCancelScheduled}
        />
      </div>
    </DashboardShell>
  );
}

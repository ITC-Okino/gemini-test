import { getUserWithAccount } from "@/app/(user)/_service/provider/get-user-with-account";
import { redirect } from "next/navigation";
import PointEventAcquires from "./_components/point-event-acquires";

type Props = {
  params: Promise<{
    pointEventId: string;
  }>;
};

/**
 * [概要]
 * ポイントイベントの獲得ページ
 */
export default async function Page(props: Props) {
  const { pointEventId } = await props.params;
  const pointEventUrl = `/payment/point/event/${pointEventId}`;

  // 利用者情報の取得
  const user = await getUserWithAccount();

  // 利用者情報が存在しない場合はリダイレクト
  if (!user || !user.userAccount) {
    const searchParams = new URLSearchParams({ from: pointEventUrl });
    redirect(`/login?${searchParams.toString()}`);
  }

  return (
    <div className="flex flex-grow flex-col items-center justify-center p-4">
      <PointEventAcquires pointEventId={pointEventId} />
    </div>
  );
}

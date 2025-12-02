import { siteConfig } from "@/app/_config/site-config";
import type { Metadata } from "next";
import { getUserWithAccount } from "../../_service/provider/get-user-with-account";
import { PaymentProcessStatusWatcher } from "./_components/payment-process-status-watcher";

interface LayoutProps {
  children?: React.ReactNode;
}

// OG情報を生成する。
export async function generateMetadata(): Promise<Metadata> {
  const description = "";
  return {
    openGraph: {
      title: siteConfig.name,
      description,
      siteName: siteConfig.name,
      type: "website",
      url: "",
      images: "",
    },
  };
}

export default async function PaymentLayout(props: LayoutProps) {
  const { children } = props;

  const user = await getUserWithAccount();

  return (
    <>
      <div className="flex w-full max-w-2xl flex-1 flex-col bg-muted">
        {children}
      </div>

      {user?.userAccount ? (
        // ユーザーの支払い処理状況を監視する
        <PaymentProcessStatusWatcher userAccountId={user.userAccount.id} />
      ) : null}
    </>
  );
}

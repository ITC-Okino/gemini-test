import Footer from "../../../../../_components/footer";

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

export default async function AuthLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen flex-col">
      {/* メインコンテンツ */}
      <main className="flex h-full flex-1 bg-white">{children}</main>
      {/* フッター */}
      <div className="bg-slate-900">
        <Footer />
      </div>
    </div>
  );
}

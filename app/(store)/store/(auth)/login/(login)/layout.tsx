interface DashboardLayoutProps {
  children?: React.ReactNode;
}

export default async function AuthLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen flex-col">
      {/* メインコンテンツ */}
      <main className="flex h-full flex-1">{children}</main>
    </div>
  );
}

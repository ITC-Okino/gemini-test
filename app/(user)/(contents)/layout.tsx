interface RootLayoutProps {
  children: React.ReactNode;
}

/**
 * 各自治体スーパーアプリのトップページ
 */
export default async function Layout({ children }: RootLayoutProps) {
  return (
    <div className="flex w-full max-w-2xl flex-1 flex-col">{children}</div>
  );
}

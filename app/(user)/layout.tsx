import { ThemeProvider } from "next-themes";
interface RootLayoutProps {
  children: React.ReactNode;
}

/**
 * 一般利用者向けのカラーテーマを設定
 */
export default async function UserLayout({ children }: RootLayoutProps) {
  return (
    <ThemeProvider forcedTheme="user">
      <div className="flex min-h-screen w-full flex-col items-center bg-white">
        {children}
      </div>
    </ThemeProvider>
  );
}

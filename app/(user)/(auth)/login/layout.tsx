import { siteConfig } from "@/app/_config/site-config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `ログイン・会員登録｜${siteConfig.name}`,
};

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

export default function AuthLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="flex w-full flex-grow flex-col items-center justify-center bg-muted">
      <div className="flex w-full max-w-2xl">{children}</div>
    </div>
  );
}

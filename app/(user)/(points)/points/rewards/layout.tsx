import { siteConfig } from "@/app/_config/site-config";
import type { Metadata } from "next";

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

export default async function PointRewardsLayout(props: LayoutProps) {
  const { children } = props;

  return (
    <>
      <div className="flex w-full max-w-2xl flex-1 flex-col bg-muted">
        {children}
      </div>
    </>
  );
}

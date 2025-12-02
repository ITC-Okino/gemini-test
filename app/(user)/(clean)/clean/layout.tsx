import { siteConfig } from "@/app/_config/site-config";
import { notFound } from "next/navigation";

interface LayoutProps {
  children?: React.ReactNode;
}

export default async function SettingsLayout(props: LayoutProps) {
  const { children } = props;

  if (!siteConfig.provider.cleanCalender) {
    return notFound();
  }

  return (
    <div className="flex w-full max-w-2xl flex-1 flex-col">{children}</div>
  );
}

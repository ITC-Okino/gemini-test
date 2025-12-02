import { siteConfig } from "@/app/_config/site-config";

/**
 * ヘッダー
 */
export default function Header(props: {
  storeName?: string;
}) {
  const { storeName } = props;
  return (
    <div className="w-full bg-background px-4 py-2">
      <img
        alt={siteConfig.name}
        src="/images/logo.svg"
        height="40"
        className="h-10"
      />
      {storeName && <p className="mt-2 text-sm">{storeName}</p>}
    </div>
  );
}

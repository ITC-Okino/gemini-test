import { siteConfig } from "@/app/_config/site-config";
import Link from "next/link";

/**
 * SNSリンク
 */
export default function SnsLinks() {
  const links = siteConfig.provider.link?.snsLinks;
  if (!links || links.length <= 0) return null;

  return (
    <div className="flex items-center justify-center gap-6 p-4">
      {links.map((link) => (
        <Link href={link.url} key={link.name} target="_blank">
          {typeof link.icon === "string" ? (
            <img src={link.icon} alt={link.name} className="h-6 w-6" />
          ) : (
            <link.icon className="h-6 w-6" />
          )}
        </Link>
      ))}
    </div>
  );
}

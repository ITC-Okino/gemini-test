import Link from "next/link";
import { siteConfig } from "../_config/site-config";

/**
 * フッター
 */
export default function Footer() {
  const about = siteConfig.provider;
  return (
    <div className="flex w-full flex-col items-center gap-4 bg-slate-900 p-5">
      {/* 各種リンク */}
      <div className="flex flex-wrap justify-center gap-3">
        <FooterLink href={about.url} label="運営会社" />
        <FooterSeparator />
        <FooterLink href={about.privacy} label="プライバシーポリシー" />
        <FooterSeparator />
        {about.cookie && (
          <>
            <FooterLink href={about.cookie} label="クッキーポリシー" />
            <FooterSeparator />
          </>
        )}
        <FooterLink href={about.tos} label="利用規約" />
      </div>
      <div className="text-white text-xs">{about.copyRight}</div>
    </div>
  );
}

function FooterLink(props: { label: string; href: string }) {
  return (
    <Link
      className="text-sm text-white"
      href={props.href}
      prefetch={false}
      rel="noopener noreferrer"
      target="_blank"
    >
      {props.label}
    </Link>
  );
}

function FooterSeparator() {
  return <div className="text-sm text-white">|</div>;
}

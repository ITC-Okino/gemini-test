import { siteConfig } from "@/app/_config/site-config";

/**
 * [概要]
 * 利用規約とプライバシーポリシーに同意する。
 */
export default function TosPrivacyPolicy() {
  return (
    <p className="text-muted-foreground text-sm">
      <a
        className="underline underline-offset-4"
        href={siteConfig.provider.tos}
        target="_blank"
        rel="noreferrer"
      >
        利用規約
      </a>
      と
      <a
        className="underline underline-offset-4"
        href={siteConfig.provider.privacy}
        target="_blank"
        rel="noreferrer"
      >
        プライバシーポリシー
      </a>
      に同意の上ご利用ください
    </p>
  );
}

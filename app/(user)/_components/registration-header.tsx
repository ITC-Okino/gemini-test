import { siteConfig } from "@/app/_config/site-config";

type Props = {
  title: string;
  hiddenLogo?: boolean;
};

/**
 * [概要]
 * 登録関連のページ用のヘッダー
 */
export function RegistrationHeader({ title, hiddenLogo }: Props) {
  return (
    <header className="z-30 flex flex-col">
      {/* ロゴ */}
      {hiddenLogo ? null : (
        <div className="flex items-center px-4 py-3">
          <img
            alt={siteConfig.name}
            src="/images/logo.svg"
            height="40"
            className="h-10"
          />
        </div>
      )}

      {/* ヘッダー */}
      <h2 className="px-4 py-6 text-3xl">{title}</h2>
    </header>
  );
}

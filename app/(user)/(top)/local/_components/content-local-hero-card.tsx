import { Card } from "@/core/components/ui/card";
import Image from "next/image";
import Link from "next/link";

type Props = {
  title?: string;
  description?: string;
  backgroundUrl: string;
  link: {
    href: string;
    external?: boolean;
  };
};

/**
 * [概要]
 * パーソナライズコンテンツのヒーローカードを表示する。
 */
export default async function ContentLocalHeroCard({
  title,
  description,
  backgroundUrl,
  link,
}: Props) {
  return (
    <Link href={link.href} target={link.external ? "_blank" : undefined}>
      <Card className="relative flex min-h-[160px] flex-col items-center justify-center gap-2 overflow-hidden bg-black/30 bg-center bg-cover px-8 py-6 text-center font-bold text-white">
        <div className="relative z-10 flex flex-col gap-2">
          {title ? <h2 className="text-base">{title}</h2> : null}
          {description ? <p className="text-sm">{description}</p> : null}
        </div>

        <Image
          src={backgroundUrl}
          alt={title || ""}
          width={320}
          height={160}
          className="pointer-events-none absolute inset-0 w-full object-cover brightness-75"
        />
      </Card>
    </Link>
  );
}

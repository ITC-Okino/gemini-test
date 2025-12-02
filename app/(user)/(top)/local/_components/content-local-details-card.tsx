import { Card } from "@/core/components/ui/card";
import Image from "next/image";
import Link from "next/link";

type Props = {
  title: string;
  description?: string;
  thumbnailUrl: string;
  link: {
    href: string;
    external?: boolean;
  };
};

/**
 * [概要]
 * パーソナライズコンテンツの詳細を表示する。
 */
export default async function ContentLocalDetailsCard({
  title,
  description,
  thumbnailUrl,
  link,
}: Props) {
  const isExternal =
    typeof link.external === "boolean"
      ? link.external
      : link.href.startsWith("http");

  return (
    <Link href={link.href} target={isExternal ? "_blank" : undefined}>
      <Card className="flex gap-3 p-2.5">
        <Image
          src={thumbnailUrl}
          alt={title}
          width={80}
          height={60}
          className="h-[60px] w-[80px] object-cover"
        />
        <div className="flex flex-col gap-2">
          <h2 className="font-bold text-sm">{title}</h2>
          <p className="text-sm">{description}</p>
        </div>
      </Card>
    </Link>
  );
}

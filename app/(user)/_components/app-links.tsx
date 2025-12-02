import PlatformLinkPlaneButton from "@/app/_components/platform-link-button";
import type { PlatformLink } from "@/app/_utils/link";
import { buttonVariants } from "@/core/components/ui/button";
import { Skeleton } from "@/core/components/ui/skeleton";
import { ChevronRight, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  title: string;
  links: ItemProps[];
  viewAllUrl?: string;
};

type ItemProps = {
  external?: boolean;
} & (
  | {
      isSkeleton: true;
      name?: string;
      url?: undefined;
      icon?: undefined;
    }
  | {
      isSkeleton?: false;
      name: string;
      url: string | PlatformLink;
      icon: string | LucideIcon;
    }
);

/**
 * リンクアイテム
 */
function LinkItem({ name, url, external, icon: Icon, isSkeleton }: ItemProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="rounded-2xl border border-border shadow">
        {!isSkeleton ? (
          <PlatformLinkPlaneButton
            url={url}
            external={external}
            className="flex h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-2xl shadow-lg"
          >
            {typeof Icon === "string" ? (
              <Image
                src={Icon}
                alt=""
                width={60}
                height={60}
                className="object-contain"
              />
            ) : Icon ? (
              <Icon className="size-9" />
            ) : null}
          </PlatformLinkPlaneButton>
        ) : (
          <Skeleton className="h-[60px] w-[60px] rounded-2xl shadow-lg" />
        )}
      </div>

      <span className="px-1 font-semibold text-xs">
        {isSkeleton ? (
          <Skeleton className="text-transparent">{name || "手続き"}</Skeleton>
        ) : (
          name
        )}
      </span>
    </div>
  );
}

/**
 * リンク一覧カード
 */
export default function AppLinks({ title, links, viewAllUrl }: Props) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-background p-4">
      <div className="mb-4 font-bold text-sm">{title}</div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(76px,90px))] justify-evenly gap-y-4">
        {links.map((link, index) => (
          <LinkItem key={index} {...link} />
        ))}

        {viewAllUrl && (
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-[60px] w-[60px] items-center justify-center">
              <Link
                href={viewAllUrl}
                className={buttonVariants({
                  variant: "outline",
                  className: "!rounded-full !p-0 h-10 w-10",
                })}
              >
                <ChevronRight className="ml-0.5 size-6 text-secondary-foreground" />
              </Link>
            </div>
            <span className="px-1 font-semibold text-xs">すべて</span>
          </div>
        )}
      </div>
    </div>
  );
}

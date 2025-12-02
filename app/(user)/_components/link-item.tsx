import { Skeleton } from "@/core/components/ui/skeleton";
import { cn } from "@/core/lib/utils";
import { type VariantProps, cva } from "class-variance-authority";
import { isNil } from "es-toolkit";
import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

export type LinkItemProps = VariantProps<typeof linkItemVariants> & {
  label: string | React.ReactNode;
  content?: string;
  href: string;
  newTab?: boolean;
  icon?: LucideIcon;
  className?: string;
  isSkeleton?: boolean;
};

const linkItemVariants = cva(
  "flex items-center justify-between rounded-md bg-background hover:bg-accent hover:text-accent-foreground text-sm font-medium",
  {
    variants: {
      variant: {
        outline: "border border-border",
      },
      size: {
        default: "font-bold py-5 px-3 gap-3 rounded-xl",
        sm: "px-2 py-3 gap-2",
        md: "px-3 py-3.5 gap-2 font-semibold rounded-xl",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

/**
 * [概要]
 * リンクを1行表示する。
 *
 * [詳細]
 * -
 *
 * [補足]
 * -
 */
export default function LinkItem(props: LinkItemProps) {
  const isSkeleton = !!props.isSkeleton;
  const isDefaultSize = isNil(props.size) || props.size === "default";
  const iconAdditionalSizeStyle = isDefaultSize
    ? "ml-1 size-6 text-primary"
    : null;

  return (
    <Link
      href={props.href}
      prefetch={false}
      target={props.newTab ? "_blank" : undefined}
      className={cn(
        linkItemVariants({
          variant: props.variant,
          size: props.size,
        }),
        props.className,
        isSkeleton && "cursor-default hover:bg-unset hover:text-unset",
      )}
    >
      {/* アイコン */}
      {props.icon ? (
        !isSkeleton ? (
          <props.icon
            className={cn("ml-1 size-4 flex-shrink-0", iconAdditionalSizeStyle)}
          />
        ) : (
          <Skeleton
            className={cn("ml-1 size-4 flex-shrink-0", iconAdditionalSizeStyle)}
          />
        )
      ) : null}

      <div className="flex w-full flex-col gap-1.5">
        {!isSkeleton ? (
          <span>{props.label}</span>
        ) : (
          <Skeleton className="w-full text-transparent">L</Skeleton>
        )}

        {/* コンテンツ */}
        {props.content && (
          <span className="line-clamp-1 overflow-hidden text-ellipsis font-light text-muted-foreground text-xs">
            {!isSkeleton ? (
              props.content
            ) : (
              <Skeleton className="w-full text-transparent">L</Skeleton>
            )}
          </span>
        )}
      </div>

      {/* アロー */}
      <span
        className={cn("flex-shrink-0 text-right", {
          "text-muted-foreground": props.variant === "outline",
        })}
      >
        {isSkeleton ? (
          <Skeleton className="size-4" />
        ) : (
          <ChevronRight className="size-4" />
        )}
      </span>
    </Link>
  );
}

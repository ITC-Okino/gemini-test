import { cn } from "@/core/lib/utils";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

export type LinkCardItemBaseProps = {
  icon: LucideIcon;
  label: React.ReactNode;
  disabled?: boolean;
  className?: string;
};

export type LinkCardItemAsLinkProps = LinkCardItemBaseProps & {
  href: string;
  external?: boolean;
  onClick?: never;
};

export type LinkCardItemAsButtonProps = LinkCardItemBaseProps & {
  href?: never;
  external?: never;
  onClick: () => void;
};

export type LinkCardItemProps =
  | LinkCardItemAsLinkProps
  | LinkCardItemAsButtonProps;

/**
 * [概要]
 * リンクカードの個別アイテムコンポーネント
 * Link または Button として使用可能
 */
export default function LinkCardItem({
  href,
  icon: Icon,
  label,
  external,
  onClick,
  disabled,
  className,
}: LinkCardItemProps) {
  const containerStyle = cn(
    "flex flex-col items-center gap-2",
    !disabled && "hover:text-accent-foreground",
    disabled && "cursor-not-allowed opacity-50",
    className,
  );

  const content = (
    <>
      <Icon className="h-8 w-8 text-primary" />
      <div className="whitespace-break-spaces text-center font-semibold text-xs">
        {label}
      </div>
    </>
  );

  if (href) {
    if (disabled) {
      return <div className={containerStyle}>{content}</div>;
    }

    return (
      <Link
        href={href}
        prefetch={false}
        target={external ? "_blank" : undefined}
        className={containerStyle}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={containerStyle}
    >
      {content}
    </button>
  );
}

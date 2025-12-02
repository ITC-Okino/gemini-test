import { type VariantProps, cva } from "class-variance-authority";

import { cn } from "@/core/lib/utils";

/**
 * [概要]
 * タグ表示用のコンポーネント
 *
 * [注意点]
 * hover要素の場合はBadgeを使用する
 */
const tagVariants = cva(
  "flex items-center justify-center text-caption border rounded-full w-fit text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground",
        muted: "border-transparent text-foreground bg-muted",
        outline: "bg-background text-foreground",
      },
      size: {
        sm: "px-2.5 h-5",
        md: "px-2.5 py-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  },
);
export interface TagProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof tagVariants> {}

/**
 * タグ表示用コンポーネント
 */
function Tag({ className, variant, size, ...props }: TagProps) {
  return (
    <div className={cn(tagVariants({ variant, size }), className)} {...props} />
  );
}

export { Tag, tagVariants };

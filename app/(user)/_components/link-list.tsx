import { Label } from "@/core/components/ui/label";
import { cn } from "@/core/lib/utils";
import { type VariantProps, cva } from "class-variance-authority";
import LinkItem, { type LinkItemProps } from "./link-item";

type LinkProps = VariantProps<typeof linkListVariants> & {
  title?: string;
  links: (LinkItemProps | null)[];
  rounded?: "md" | "xl";
  children?: React.ReactNode;
};

const linkListVariants = cva("relative", {
  variants: {
    gap: {
      true: "flex flex-col gap-2",
      false: undefined,
    },
  },
  defaultVariants: {
    gap: true,
  },
});

/**
 * [概要]
 * 基本設定
 */
export default function LinkList({ rounded = "md", ...props }: LinkProps) {
  const isGapDisabled = props.gap === false;

  const roundedCorners = isGapDisabled
    ? {
        top: rounded === "md" ? "rounded-t-md" : "rounded-t-xl",
        bottom: rounded === "md" ? "rounded-b-md" : "rounded-b-xl",
      }
    : undefined;

  return (
    <div className="flex flex-col gap-2">
      {props.title && <Label className="font-semibold">{props.title}</Label>}

      <div className={cn(linkListVariants(props))}>
        {props.links.map((link, index) => {
          if (!link) return null;

          const isOutlineVariant = link.variant === "outline";
          const isFirstItem = index === 0;
          const isLastItem = index === props.links.length - 1;

          return (
            <LinkItem
              key={index}
              {...link}
              className={cn({
                // アウトラインバリアントの場合の境界線調整
                "border-y-0": isGapDisabled && isOutlineVariant,

                // ギャップなしの場合のベーススタイル
                "rounded-none": isGapDisabled,
                "border-x border-b": isGapDisabled,

                // 最初のアイテムのスタイル
                [roundedCorners?.top ?? "rounded-t-md"]:
                  isFirstItem && roundedCorners?.top,
                "border-t": isGapDisabled && isFirstItem && isOutlineVariant,

                // 最後のアイテムのスタイル
                [roundedCorners?.bottom ?? "rounded-b-md"]:
                  isLastItem && roundedCorners?.bottom,
              })}
            />
          );
        })}
        {props.children}
      </div>
    </div>
  );
}

import { cn } from "@/core/lib/utils";

type LinkCardProps = {
  title?: string;
  items: (React.ReactNode | null | undefined)[];
  className?: string;
};

/**
 * [概要]
 * アイコン付きのリンクを4列グリッドで表示するカード
 */
export default function LinkCard({ title, items, className }: LinkCardProps) {
  const filteredItems = items.filter(Boolean) as React.ReactNode[];
  const itemCount = filteredItems.length;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-background p-3 shadow-sm",
        className,
      )}
    >
      {title ? (
        <h3 className="text-center font-medium text-sm">{title}</h3>
      ) : null}
      <div
        className={cn("mb-1 grid justify-evenly gap-2", !title && "mt-1")}
        style={{
          gridTemplateColumns: `repeat(${itemCount}, minmax(76px,90px))`,
        }}
      >
        {filteredItems}
      </div>
    </div>
  );
}

import { cn } from "@/core/lib/utils";
import { AlertCircle } from "lucide-react";

type Props = {
  title: string;
  className?: string;
  icon?: React.ReactNode;
};

/**
 * 空の状態を表示するアラート
 */
export default function EmptyStateAlert({ title, className, icon }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center",
        className,
      )}
    >
      {icon ? (
        icon
      ) : (
        <AlertCircle className="mb-4 h-12 w-12 text-muted-foreground" />
      )}
      <h3 className="mb-2 font-semibold text-lg">{title}</h3>
    </div>
  );
}

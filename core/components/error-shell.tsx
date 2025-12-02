import type { ErrorCardProps } from "./error-card";
import ErrorCard from "./error-card";

type ErrorShellProps = ErrorCardProps;

/**
 * エラー画面を表示するコンポーネント
 */
export default function ErrorShell(props: ErrorShellProps) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted p-4">
      <ErrorCard {...props} />
    </div>
  );
}

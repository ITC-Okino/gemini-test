import { AlertCircle } from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/core/components/ui/alert";
import { cn } from "@/core/lib/utils";

type Props = {
  title?: string;
  description?: React.ReactNode;
  index?: number;
  variant?: "default" | "destructive" | null | undefined; //デフォルトはdestructive
};
/**
 * [概要]
 * 主にサーバー側で発生するエラーを表示するコンポーネント
 */
export default function ErrorAlert(props: Props) {
  return (
    <Alert variant={props.variant ?? "destructive"}>
      <AlertCircle className="size-4" />
      <AlertTitle className={cn(!props.description && "mb-0")}>
        {props.title}
      </AlertTitle>
      <AlertDescription>
        {props.index !== undefined && (
          <span className="mr-2">{props.index + 2}行目: </span>
        )}
        {props.description}
      </AlertDescription>
    </Alert>
  );
}

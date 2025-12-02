import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/core/components/ui/alert";
import { AlertCircle } from "lucide-react";

export function OdakyuOneRequiredAlert() {
  return (
    <Alert variant="destructive">
      <AlertCircle className="size-4" />
      <AlertTitle>交換にはONEとのID連携が必要です</AlertTitle>
      <AlertDescription>
        アカウント情報画面から、ご登録済みの小田急ONE IDとの連携いただけます。
      </AlertDescription>
    </Alert>
  );
}

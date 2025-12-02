"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/core/components/ui/alert-dialog";
import { Circle } from "lucide-react";
import Link from "next/link";

/**
 * 処理中に表示する用のダイアログの props
 */
export type PaymentProcessingDialogDisplayProps =
  | {
      failedMessage?: React.ReactNode;
      failedTitle?: undefined;
      failedDescription?: undefined;
    }
  | {
      failedMessage?: undefined;
      failedTitle: NonNullable<React.ReactNode>;
      failedDescription: NonNullable<React.ReactNode>;
    };

/**
 * 処理中に表示する用のダイアログの props
 */
export type PaymentProcessingDialogProps = { open: boolean } & (
  | {
      failed?: undefined;
      failedTitle?: undefined;
      failedDescription?: undefined;
      failedMessage?: undefined;
      fallbackPath?: undefined;
      fallbackButtonText?: undefined;
    }
  | (PaymentProcessingDialogDisplayProps & {
      failed: boolean;
      fallbackPath: string;
      fallbackButtonText: string;
    })
);

/**
 * 処理中に表示する用のダイアログ
 */
export function PaymentProcessingDialog({
  open,
  failed,
  failedMessage,
  failedTitle,
  failedDescription,
  fallbackPath,
  fallbackButtonText,
}: PaymentProcessingDialogProps) {
  return (
    <>
      <AlertDialog open={open && !failed}>
        <AlertDialogContent className="border-none bg-transparent text-center text-background shadow-none">
          <AlertDialogTitle className="font-normal text-base">
            処理中
          </AlertDialogTitle>
          <div className="flex items-center justify-center gap-2.5">
            <Circle className="h-2 w-2 fill-background" />
            <Circle className="h-2 w-2 fill-background" />
            <Circle className="h-2 w-2 fill-background" />
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={open && failed}>
        <AlertDialogContent>
          <AlertDialogHeader>
            {failedTitle && failedDescription ? (
              <>
                <AlertDialogTitle className="font-normal text-base">
                  {failedTitle}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {failedDescription}
                </AlertDialogDescription>
              </>
            ) : (
              <>
                <AlertDialogTitle className="font-normal text-base">
                  処理に失敗しました
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {failedMessage ? failedMessage : null}
                  {failedMessage ? <br /> : null}
                  お手数ですが、再度お試しください。
                </AlertDialogDescription>
              </>
            )}
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogAction asChild>
              <Link href={fallbackPath || ""} replace>
                {fallbackButtonText}
              </Link>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

"use client";

import { Button } from "@/core/components/ui/button";
import { useToast } from "@/core/components/ui/use-toast";
import { errorMessages } from "@/core/lib/exceptions/error-message";
import { cn } from "@/core/lib/utils";
import { ScanLine, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { isActiveStoreAction } from "../../../(auth)/_services/is-active-store-action";

type Props = {
  storeId: string;
  label: string;
  scanPath: string;
  volumePresets?: number[];
};

/**
 * 決済を開始するためのフォーム。
 */
export function PaymentCPMForm({
  storeId,
  label,
  scanPath,
  volumePresets,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();

  // 入力金額
  const [volume, setVolume] = useState(0);

  // 支払いフォームの送信中かどうか
  const [isSubmitting, startSubmitTransition] = useTransition();
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startSubmitTransition(async () => {
      if (isInvalidPayInput) return;

      const isActiveStore = await isActiveStoreAction(storeId, {
        checkPublished: true,
      }).catch(() => null);

      // 予期せぬエラーが発生した場合
      if (!isActiveStore || !isActiveStore.ok) {
        const cause = isActiveStore?.cause;
        return void toast({
          title: cause?.title || errorMessages.UnexpectedError,
          description: cause?.description,
          variant: "destructive",
        });
      }

      // 店舗へのアクセス権限がない場合
      if (!isActiveStore.data) {
        return void toast({
          title: "店舗へのアクセス権限がありません。",
          description: errorMessages.SERVER_RESPONSE_ERROR,
          variant: "destructive",
        });
      }

      const searchParams = new URLSearchParams({
        volume: volume.toString(),
      });
      return router.push(
        `/store/${storeId}/payment${scanPath}?${searchParams.toString()}`,
      );
    });
  }

  // 入力を防止している場合
  const isInvalidPayInput = isSubmitting || Number.isNaN(volume) || volume <= 0;
  const [isFocusedVolumeInput, setIsFocusedVolumeInput] = useState(false);

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <div className="flex flex-col gap-2">
        <div className="text-sm">{label}</div>
        <div className="flex flex-col gap-3">
          <div
            className={cn(
              "flex items-end gap-2 border-b py-2 focus:border-primary",
              isFocusedVolumeInput && "border-primary",
            )}
            onFocus={() => setIsFocusedVolumeInput(true)}
            onBlur={() => setIsFocusedVolumeInput(false)}
          >
            <input
              id="volume"
              className="w-full text-right font-bold text-3xl outline-none"
              type="text"
              pattern="[0-9]*"
              inputMode="numeric"
              autoComplete="off"
              min={0}
              value={volume.toString()}
              onChange={(e) => setVolume(Number(e.target.value) || 0)}
            />
            <label htmlFor="volume" className="text-sm">
              円
            </label>
          </div>
        </div>
      </div>

      {volumePresets && (
        <div className="flex items-center justify-between gap-2 py-5">
          <div className="flex gap-2 overflow-x-auto">
            {volumePresets.map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                onClick={() => setVolume(volume + preset)}
                className="w-fit"
                variant="outline"
              >
                <span>＋ {preset.toLocaleString()}</span>
              </Button>
            ))}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setVolume(0)}
            className="w-fit"
          >
            <X className="mr-2 size-4" />
            <span>クリア</span>
          </Button>
        </div>
      )}

      <Button size="lg" disabled={isInvalidPayInput} className="gap-2 px-8">
        <ScanLine className="size-4" />
        <span className="flex-grow">QRコードをスキャン</span>
      </Button>
    </form>
  );
}

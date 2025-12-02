"use client";

import { Button } from "@/core/components/ui/button";
import { Input } from "@/core/components/ui/input";
import { placeholders } from "@/core/lib/utils/placeholders";
import { ArrowRightIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  environment: string;
  storeId: string;
  volume: number;
  confirmPath: string;
};

/**
 * 開発用で CPM の支払い確認ページを遷移する入力欄
 */
export default function DevPaymentCPMEntrySubmitter({
  environment,
  storeId,
  volume,
  confirmPath,
}: Props) {
  if (environment !== "development") {
    throw new Error("This component is only available in development mode");
  }

  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const searchParams = new URLSearchParams({
          volume: volume.toString(),
          cardToken: token || "",
        });
        router.replace(
          `/store/${storeId}/payment${confirmPath}?${searchParams.toString()}`,
        );
      }}
      className="flex flex-nowrap gap-2"
    >
      <Input
        className="h-8"
        placeholder={placeholders.cardToken}
        value={token || ""}
        onChange={(event) => setToken(event.target.value)}
      />
      <Button className="h-8 w-8" type="submit" variant="secondary" size="icon">
        <ArrowRightIcon className="h-4 w-4" />
      </Button>
    </form>
  );
}

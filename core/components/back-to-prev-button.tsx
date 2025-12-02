"use client";

import { useRouter } from "next/navigation";

import { Button } from "./ui/button";

/**
 * [概要]
 * 前のページに戻るボタン
 */
export default function BackToPrevButton() {
  const router = useRouter();
  return (
    <Button
      className={"w-full sm:w-fit"}
      size="lg"
      onClick={() => router.back()}
    >
      前のページに戻る
    </Button>
  );
}

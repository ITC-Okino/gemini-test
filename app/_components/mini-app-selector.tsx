"use client";

import { siteConfig } from "@/app/_config/site-config";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/core/components/ui/select";
import { Smile } from "lucide-react";

/**
 * ミニアプリ選択コンポーネント
 * サイドバーのヘッダーに配置され、連携アプリ間の遷移を可能にする
 */
export function MiniAppSelector() {
  const miniApps = siteConfig.provider.link?.miniApps || [];

  // アプリ選択時の処理
  const handleAppChange = (appUrl: string) => {
    window.location.href = appUrl;
  };

  // ミニアプリが設定されていない場合は何も表示しない
  if (miniApps.length === 0) {
    return null;
  }

  return (
    <div className="w-full p-2">
      <Select value={undefined} onValueChange={handleAppChange}>
        <SelectTrigger className="border border-sidebar-border bg-background">
          <div className="flex items-center gap-2">
            <Smile className="size-4" />
            <SelectValue placeholder="自治体ポータル" />
          </div>
        </SelectTrigger>
        <SelectContent>
          {/* 連携アプリ */}
          {miniApps.map((app, index) => (
            <SelectItem key={index} value={app.url}>
              <div className="flex items-center gap-2">
                <span>{app.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

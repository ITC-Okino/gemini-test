"use client";

import { districtIdStore } from "@/app/(user)/(clean)/clean/_utils/clean-calendar-store";
import { getAreaOptions } from "@/app/(user)/(clean)/clean/_utils/get-area-options";
import { buttonVariants } from "@/core/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/core/components/ui/select";
import { cn } from "@/core/lib/utils";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

/**
 * エリアと町丁目を選択するためのフォームコンポーネント
 */
export function CleanAreaSelector() {
  // エリアと町丁目の選択状態を管理
  // 初期値は空文字列で、未選択状態を表現
  const [selectedArea, setSelectedArea] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");

  // エリアオプションのデータを取得し、再レンダリングを防ぐためにメモ化
  const areaOptions = useMemo(() => getAreaOptions(), []);

  // localStorageから保存されたdistrictIdを取得し、エリアと町丁目の初期値を設定
  useEffect(() => {
    const savedDistrictId = districtIdStore.get();
    if (savedDistrictId) {
      // 保存されたdistrictIdが属するエリアを探す
      for (const area of areaOptions) {
        const district = area.districts.find((d) => d.id === savedDistrictId);
        if (district) {
          setSelectedArea(area.id);
          setSelectedDistrict(savedDistrictId);
          break;
        }
      }
    }
  }, [areaOptions]);

  // 選択されたエリアに対応する町丁目リストを生成
  // エリアが選択されていない場合は空配列を返す
  const districts = useMemo(
    () =>
      selectedArea
        ? (areaOptions.find((a) => a.id === selectedArea)?.districts ?? [])
        : [],
    [selectedArea, areaOptions],
  );

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <div className="grid w-full gap-2">
          <label className="font-medium text-sm" htmlFor="area">
            お住まいのエリア
          </label>
          <Select
            value={selectedArea}
            onValueChange={(value) => {
              setSelectedArea(value);
              setSelectedDistrict(""); // エリアが変更されたら、町丁目の選択をクリア
            }}
          >
            <SelectTrigger id="area">
              <SelectValue placeholder="選択してください" />
            </SelectTrigger>
            <SelectContent>
              {areaOptions.map((area) => (
                <SelectItem key={area.id} value={area.id}>
                  {area.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid w-full gap-2">
          <label
            className={cn("font-medium text-sm", !selectedArea && "opacity-50")}
            htmlFor="district"
          >
            町丁目
          </label>
          <Select
            value={selectedDistrict}
            onValueChange={setSelectedDistrict}
            disabled={!selectedArea}
          >
            <SelectTrigger id="district">
              <SelectValue placeholder="選択してください" />
            </SelectTrigger>
            <SelectContent>
              {districts.map((district) => (
                <SelectItem key={district.id} value={district.id}>
                  {district.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Link
        href={`/clean/${selectedDistrict}`}
        className={cn(
          buttonVariants({
            className: "w-full justify-between px-8",
            size: "lg",
          }),
          // 未選択時はボタンを無効化状態のスタイルに
          !selectedArea || !selectedDistrict
            ? "!bg-popover-foreground !text-primary-foreground cursor-not-allowed rounded-md opacity-50"
            : "",
        )}
        prefetch={false} // パフォーマンス最適化のためプリフェッチを無効化
        aria-disabled={!selectedArea || !selectedDistrict} // アクセシビリティのため無効状態を明示
        onClick={(e) => {
          // 未選択時はクリックイベントをキャンセル
          if (!selectedArea || !selectedDistrict) {
            e.preventDefault();
          }
          districtIdStore.set(selectedDistrict);
        }}
        // キーボード操作時の挙動制御：未選択時はフォーカス不可
        tabIndex={!selectedArea || !selectedDistrict ? -1 : undefined}
      >
        <span className="flex-grow text-center">表示する</span>
      </Link>
    </div>
  );
}

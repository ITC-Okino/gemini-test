"use client";

import JsBarcode from "jsbarcode";
import { useLayoutEffect } from "react";
import { cn } from "../lib/utils";

type BarcodeType = "CODE128" | "NW_7" | "JAN13";

const formatMap = {
  CODE128: "CODE128",
  NW_7: "codabar",
  JAN13: "EAN13",
};

/**
 * [概要]
 * バーコードを表示するコンポーネント
 *
 * [補足]
 * EAN13 = JAN13
 * Codabar = NW-7
 */
export default function Barcode({
  className,
  value,
  type,
  lineWidth,
  lineHeight,
  valueClassName,
  shouldShowValue,
  formatValue,
}: {
  className?: string;
  value: string;
  type: BarcodeType;
  lineWidth?: number;
  lineHeight?: number;
  valueClassName?: string;
  shouldShowValue?: boolean; // バーコードの値を表示するかどうか
  formatValue?: (value: string) => string; // バーコードの値を表示する際にフォーマットする関数
}) {
  const format = formatMap[type];

  useLayoutEffect(() => {
    if (!format) return;

    // NOTE: key があると jsbarcode がうまく読み取ってくれないため、設定がない場合は空オブジェクトを渡す
    const options: { width?: number; height?: number } = {};
    if (lineWidth) options.width = lineWidth;
    if (lineHeight) options.height = lineHeight;

    JsBarcode("#barcode", value, {
      format,
      displayValue: false,
      background: "transparent",
      ...options,
    });
  }, [format, value, lineWidth, lineHeight]);

  return (
    <div className={cn("flex w-full flex-col items-center", className)}>
      <svg className="w-full" id="barcode" />
      {shouldShowValue && (
        <div className={cn("text-center text-xs", valueClassName)}>
          {formatValue?.(value) || value}
        </div>
      )}
    </div>
  );
}

"use client";

import { QRCodeSVG } from "qrcode.react";

/**
 * [概要]
 * QRコードを表示するコンポーネント
 */
export default function QRcode(props: {
  value: string;
  size?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div className="flex w-full flex-col items-center">
      <QRCodeSVG value={props.value} size={props.size} style={props.style} />
    </div>
  );
}

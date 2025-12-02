import { Text } from "@react-email/components";
import type * as React from "react";

import { baseText } from "../_config/styles";

export default function LabelAndText({
  label = "ラベル",
  children = "テキスト",
  style,
}: {
  label: string;
  children: React.ReactNode;
  style?: React.CSSProperties | undefined;
}) {
  return (
    <Text style={{ ...baseText, ...style }}>
      <span style={{ fontWeight: "bold" }}>{label}：</span>
      {children}
    </Text>
  );
}

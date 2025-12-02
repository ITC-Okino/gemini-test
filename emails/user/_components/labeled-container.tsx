import { Container, Text } from "@react-email/components";
import type * as React from "react";

import { baseText } from "../_config/styles";

export default function LabeledContainer({
  label = "ラベル",
  children = <Text>コンテンツ</Text>,
  style,
}: {
  label: string;
  children: React.ReactNode;
  style?: React.CSSProperties | undefined;
}) {
  return (
    <Container style={{ ...style }}>
      <Text
        style={{
          ...baseText,
          fontWeight: "bold",
          margin: "0 0 8px 0",
        }}
      >
        {label}
      </Text>
      {children}
    </Container>
  );
}

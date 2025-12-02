import type * as React from "react";

/**
 * タイトルテキストのスタイル
 */
export const headingText: React.CSSProperties = {
  fontSize: "24px",
  fontWeight: "600",
  lineHeight: "1.6",
};

/**
 * 基本テキストのスタイル
 */
export const baseText: React.CSSProperties = {
  fontSize: "16px",
  fontWeight: "300",
  lineHeight: "1.6",
};

/**
 * サブテキストのスタイル
 */
export const subText: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: "300",
  lineHeight: "1.6",
};

/**
 * リンクの色
 */
export const linkColor = "#0C893A";

/**
 * 標準リンクテキスト
 */
export const baseLink: React.CSSProperties = {
  ...baseText,
  color: linkColor,
  textDecoration: "underline",
  textDecorationColor: linkColor,
};

/**
 * インラインのLink
 */
export const inlineLink: React.CSSProperties = {
  ...subText,
  color: linkColor,
  textDecoration: "underline",
  textDecorationColor: linkColor,
};

/**
 * ボタンの色
 */
export const buttonColor = "#21AA2E";

/**
 * ボタンのスタイル
 */
export const baseButton: React.CSSProperties = {
  ...baseText,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: buttonColor,
  color: "#fff",
  padding: "12px 32px",
  borderRadius: "6px",
};

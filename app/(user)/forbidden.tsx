"use client";

import ForbiddenErrorShell from "../(error)/error/_components/forbidden-error-shell";

/**
 * アクセス権限が存在しない場合のエラーページ
 */
export default function Forbidden() {
  return <ForbiddenErrorShell />;
}

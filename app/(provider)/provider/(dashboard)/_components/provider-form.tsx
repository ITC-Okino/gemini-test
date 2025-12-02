"use client";

import { siteConfig } from "@/app/_config/site-config";
import DataDisplay from "@/core/components/data-form/data-display";
import type { ObjectDef } from "@/core/types/fields";
import { any } from "valibot";

// フォームの定義
const objectDef: ObjectDef = {
  title: "自治体設定",
  fields: {
    // 地方公共団体コード
    id: {
      label: "自治体ID",
      required: true,
      type: "text",
    },
    prefecture: {
      label: "都道府県",
      required: true,
      type: "text",
    },
    // 自治体名
    name: {
      label: "自治体名",
      required: true,
      type: "text",
    },
    // サービス名
    serviceName: {
      label: "サービス名称",
      required: true,
      type: "text",
    },
  },
};

/**
 * [概要]
 * 自治体登録、更新フォーム
 */
export default function ProviderForm() {
  return (
    <div>
      <DataDisplay
        objectDef={objectDef}
        defaultValues={{
          id: siteConfig.provider.id,
          prefecture: siteConfig.provider.prefecture,
          name: siteConfig.provider.name,
          serviceName: siteConfig.name,
        }}
        model={any()}
        action={null}
        readOnly={true}
      />
    </div>
  );
}

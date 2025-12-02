import { siteConfig } from "@/app/_config/site-config";
import { describe, expect, it } from "vitest";
import { getProviderArea } from "./get-provider-area";

describe("getProviderArea", async () => {
  it("自治体のエリア一覧を正常に取得できること", async () => {
    const result = await getProviderArea();

    expect(result.length).toBeGreaterThanOrEqual(1);
    expect(result[0]).toMatchObject({
      id: siteConfig.provider.settings.area[0],
      name: siteConfig.provider.settings.area[0],
    });
  });
});

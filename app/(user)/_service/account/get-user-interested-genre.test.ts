import { siteConfig } from "@/app/_config/site-config";
import { describe, expect, it } from "vitest";
import { getProviderInterestedGenre } from "./get-user-interested-genre";

describe("getProviderInterestedGenre", async () => {
  it("自治体の興味があるジャンル一覧を正常に取得できること", async () => {
    const result = await getProviderInterestedGenre();

    expect(result.length).toBeGreaterThanOrEqual(1);
    expect(
      result.some(
        (item) =>
          item.id === siteConfig.provider.settings.interestGenre[0] &&
          item.name === siteConfig.provider.settings.interestGenre[0],
      ),
    ).toBe(true);
  });
});

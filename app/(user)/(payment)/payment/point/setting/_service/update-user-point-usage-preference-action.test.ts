import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { PointUsagePreferenceEnum } from "@/db";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { updateUserPointUsagePreference } from "./update-user-point-usage-preference-action";

describe("updateUserPointUsagePreference", async () => {
  const testUserWithAccount = await generateTestUserWithAccount();

  afterAll(async () => {
    vi.resetAllMocks();
  });

  it("ポイント使用設定を USE に更新できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await updateUserPointUsagePreference(
      PointUsagePreferenceEnum.USE,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.pointUsagePreference).toBe(
        PointUsagePreferenceEnum.USE,
      );
    }
  });

  it("ポイント使用設定を SAVE に更新できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await updateUserPointUsagePreference(
      PointUsagePreferenceEnum.SAVE,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.pointUsagePreference).toBe(
        PointUsagePreferenceEnum.SAVE,
      );
    }
  });
});

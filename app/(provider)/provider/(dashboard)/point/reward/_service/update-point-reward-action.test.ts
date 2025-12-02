import { db, pointRewards } from "@/db";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdatePointRewardModelType } from "./models";
import { updatePointRewardAction } from "./update-point-reward-action";

describe("updatePointRewardAction", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にポイント交換商品が更新される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      image: "old.jpg",
      description: "古い説明",
      category: PointRewardCategoryEnum.PRODUCT,
      requiredPoint: 100,
      limitCount: 1000,
      rewardEndAt: new Date("2024-12-31"),
    });

    const updateData: UpdatePointRewardModelType = {
      id: testReward.id,
      name: "更新後の商品名",
      image: "new.jpg",
      requiredPoint: 200,
      limitCount: 500,
      rewardEndAt: new Date("2025-12-31"),
      validUntil: new Date("2025-12-31"),
      description: "新しい説明",
      notice: "新しい注意事項",
    };

    const result = await updatePointRewardAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // データベースが正しく更新されたか確認
    const [updatedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testReward.id))
      .limit(1);

    expect(updatedReward).toBeDefined();
    expect(updatedReward.name).toBe(updateData.name);
    expect(updatedReward.image).toBe(updateData.image);
    expect(updatedReward.requiredPoint).toBe(updateData.requiredPoint);
    expect(updatedReward.limitCount).toBe(updateData.limitCount);
    expect(updatedReward.description).toBe(updateData.description);
    expect(updatedReward.notice).toBe(updateData.notice);
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await updatePointRewardAction({
      data: {
        id: "non-existent-id",
        name: "テスト",
        image: "test.jpg",
        requiredPoint: 100,
        limitCount: 1000,
        rewardEndAt: new Date("2024-12-31"),
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause?.title).toBe("想定外のエラーが発生しました");
    }
  });
});

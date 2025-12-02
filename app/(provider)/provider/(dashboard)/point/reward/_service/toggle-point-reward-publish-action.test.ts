import { getId } from "@/core/lib/utils/id";
import { db, pointRewards } from "@/db";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { togglePointRewardPublishAction } from "./toggle-point-reward-publish-action";

describe("togglePointRewardPublishAction", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に公開状態が切り替わる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.PRODUCT,
      rewardEndAt: new Date("2024-12-31"),
      status: ActiveStatusEnum.INACTIVE,
    });

    const result = await togglePointRewardPublishAction({
      data: {
        id: testReward.id,
        published: true,
      },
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
    expect(updatedReward.status).toBe(ActiveStatusEnum.ACTIVE);
  });

  it("非公開に切り替えられる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイント交換商品を作成（公開状態）
    const [testReward] = await db
      .insert(pointRewards)
      .values({
        name: `テスト商品${getId()}`,
        description: "テスト商品の説明",
        image: "https://example.com/image.jpg",
        category: PointRewardCategoryEnum.PRODUCT,
        requiredPoint: 100,
        limitCount: 1000,
        rewardEndAt: new Date("2024-12-31"),
        status: ActiveStatusEnum.ACTIVE,
      })
      .returning();

    const result = await togglePointRewardPublishAction({
      data: {
        id: testReward.id,
        published: false,
      },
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

    expect(updatedReward.status).toBe(ActiveStatusEnum.INACTIVE);
  });

  it("商品種別がクーポン・体験の場合、ステータス無効の場合は再公開不可", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const testMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    // テスト用のポイント交換商品を作成（公開状態）
    const [testReward] = await db
      .insert(pointRewards)
      .values({
        name: `テスト商品${getId()}`,
        description: "テスト商品の説明",
        image: "https://example.com/image.jpg",
        category: PointRewardCategoryEnum.COUPON,
        requiredPoint: 100,
        limitCount: 1000,
        rewardEndAt: new Date("2024-12-31"),
        status: ActiveStatusEnum.INACTIVE,
        merchantId: testMerchant.id,
      })
      .returning();

    const result = await togglePointRewardPublishAction({
      data: {
        id: testReward.id,
        published: true,
      },
    });

    expect(result.ok).toBe(false);
  });
});

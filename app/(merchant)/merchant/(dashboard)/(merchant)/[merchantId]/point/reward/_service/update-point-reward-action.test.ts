import { DateTime } from "@/core/lib/date";
import { db, pointRewards } from "@/db";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStores } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdatePointRewardModelType } from "./models";
import { updatePointRewardAction } from "./update-point-reward-action";

describe("updatePointRewardAction", { sequential: true }, async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店ストアを作成
  const testMerchantStores = await generateTestMerchantStores(1, () => ({
    merchantId: testMerchant.id,
  }));

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にポイント交換商品が更新される", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      image: "old.jpg",
      description: "古い説明",
      category: PointRewardCategoryEnum.COUPON,
      requiredPoint: 100,
      limitCount: 1000,
      rewardEndAt: new Date("2024-12-31"),
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStores[0].id,
    });

    const updateData: UpdatePointRewardModelType = {
      id: testReward.id,
      name: "更新後の商品名",
      image: "new.jpg",
      category: PointRewardCategoryEnum.COUPON,
      requiredPoint: 200,
      limitCount: 500,
      rewardEndAt: new Date("2025-12-31"),
      validUntil: new Date("2025-12-31"),
      description: "新しい説明",
      notice: "新しい注意事項",
      createdByMerchantId: testMerchant.id,
      merchantStore: {
        id: testMerchantStores[0].id,
      },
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
    expect(updatedReward.merchantStoreId).toBe(updateData.merchantStore?.id);
    expect(updatedReward.rewardEndAt).toStrictEqual(
      DateTime.fromJSDate(updateData.rewardEndAt as Date)
        .endOf("day")
        .toJSDate(),
    );
    expect(updatedReward.validUntil).toStrictEqual(
      DateTime.fromJSDate(updateData.validUntil as Date)
        .endOf("day")
        .toJSDate(),
    );
  });

  it("自治体メンバーはポイント交換商品を更新できない", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "MEMBER",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
    });

    const updateData: UpdatePointRewardModelType = {
      id: testReward.id,
      name: "更新後の商品名",
      image: "new.jpg",
      category: PointRewardCategoryEnum.COUPON,
      requiredPoint: 200,
      createdByMerchantId: testMerchant.id,
    };

    const result = await updatePointRewardAction({
      data: updateData,
    });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUser);

    const updateData: UpdatePointRewardModelType = {
      id: "non-existent-id",
      name: "更新後の商品名",
      image: "new.jpg",
      category: PointRewardCategoryEnum.COUPON,
      requiredPoint: 200,
      createdByMerchantId: testMerchant.id,
    };

    const result = await updatePointRewardAction({
      data: updateData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});

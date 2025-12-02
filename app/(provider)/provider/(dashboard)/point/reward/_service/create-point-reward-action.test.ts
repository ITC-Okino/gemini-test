import { errorMessages } from "@/core/lib/exceptions/error-message";
import { getId } from "@/core/lib/utils/id";
import { db, pointRewards } from "@/db";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createPointRewardAction } from "./create-point-reward-action";
import type { CreatePointRewardModelType } from "./models";

describe("createPointRewardAction", { sequential: true }, async () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  // 部門を生成
  const providerDivision = await generateTestProviderDivision();

  it("正常にポイント交換商品が作成される", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const testName = `テスト商品${getId()}`;
    const testData: CreatePointRewardModelType = {
      name: testName,
      providerDivision: {
        id: providerDivision.id,
      },
      image: "test.jpg",
      category: PointRewardCategoryEnum.PRODUCT,
      requiredPoint: 100,
      limitCount: 1000,
      rewardEndAt: new Date("2024-12-31"),
      validUntil: new Date("2024-12-31"),
      description: "テスト商品です",
      notice: "注意事項です",
    };

    const result = await createPointRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const [savedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, result.data!.id))
      .limit(1);

    expect(savedReward).toBeDefined();
    expect(savedReward.name).toBe(testData.name);
    expect(savedReward.providerDivisionId).toBe(providerDivision.id);
    expect(savedReward.image).toBe(testData.image);
    expect(savedReward.category).toBe(testData.category);
    expect(savedReward.requiredPoint).toBe(testData.requiredPoint);
    expect(savedReward.limitCount).toBe(testData.limitCount);
    expect(savedReward.description).toBe(testData.description);
    expect(savedReward.notice).toBe(testData.notice);
  });

  it("必須項目が不足している場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const result = await createPointRewardAction({
      //@ts-ignore
      data: {
        name: "テスト商品",
        rewardEndAt: new Date("2024-12-31"),
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error(errorMessages.UnexpectedError);
    }
    expect(result.cause?.title).toBe(errorMessages.UnexpectedError);
  });

  it("カテゴリーがクーポン・体験の場合は加盟店IDが必須", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const testName = `テスト商品${getId()}`;
    const testData: CreatePointRewardModelType = {
      name: testName,
      providerDivision: {
        id: providerDivision.id,
      },
      image: "test.jpg",
      category: PointRewardCategoryEnum.COUPON,
      requiredPoint: 100,
      limitCount: 1000,
      rewardEndAt: new Date("2024-12-31"),
      validUntil: new Date("2024-12-31"),
      description: "テスト商品です",
      notice: "注意事項です",
    };

    const result = await createPointRewardAction({
      data: testData,
    });

    expect(result.ok).toBe(false);
  });
});

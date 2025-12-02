import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import { db, pointRewards } from "@/db";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStores } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createPointRewardAction } from "./create-point-reward-action";
import type { CreatePointRewardModelType } from "./models";

describe("createPointRewardAction", { sequential: true }, async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店ストアを作成
  const testMerchantStores = await generateTestMerchantStores(1, () => ({
    merchantId: testMerchant.id,
  }));

  // テストユーザーの生成
  const testUser = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にポイント交換商品が作成される", async () => {
    mockCheckCurrentUser(testUser);

    const testData: CreatePointRewardModelType = {
      name: `テスト交換商品${getId()}`,
      image: "test.jpg",
      category: PointRewardCategoryEnum.COUPON,
      requiredPoint: 100,
      createdByMerchantId: testMerchant.id,
      merchantStore: {
        id: testMerchantStores[0].id,
      },
      limitCount: 1000,
      rewardEndAt: new Date("2024-12-31"),
      validUntil: new Date("2024-12-31"),
      description: "テスト交換商品です",
      notice: "注意事項です",
    };

    const result = await createPointRewardAction({ data: testData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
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
    expect(savedReward.image).toBe(testData.image);
    expect(savedReward.category).toBe(testData.category);
    expect(savedReward.requiredPoint).toBe(testData.requiredPoint);
    expect(savedReward.merchantId).toBe(testData.createdByMerchantId);
    expect(savedReward.merchantStoreId).toBe(testData.merchantStore?.id);
    expect(savedReward.limitCount).toBe(testData.limitCount);
    expect(savedReward.description).toBe(testData.description);
    expect(savedReward.notice).toBe(testData.notice);
    expect(savedReward.applicationStatus).toBe("DRAFT");
    expect(savedReward.status).toBe(ActiveStatusEnum.INACTIVE);
    expect(savedReward.createdByMerchantId).toBe(testData.createdByMerchantId);
    expect(savedReward.rewardEndAt).toStrictEqual(
      DateTime.fromJSDate(testData.rewardEndAt).endOf("day").toJSDate(),
    );
    expect(savedReward.validUntil).toStrictEqual(
      DateTime.fromJSDate(testData.validUntil as Date)
        .endOf("day")
        .toJSDate(),
    );
  });

  it("自治体メンバーはポイント交換商品を登録できない", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "MEMBER",
    });
    mockCheckCurrentUser(testUser);

    const testData: CreatePointRewardModelType = {
      name: `テスト交換商品${getId()}`,
      image: "test.jpg",
      category: PointRewardCategoryEnum.COUPON,
      requiredPoint: 100,
      createdByMerchantId: testMerchant.id,
      merchantStore: {
        id: testMerchantStores[0].id,
      },
      limitCount: 1000,
      rewardEndAt: new Date("2024-12-31"),
      validUntil: new Date("2024-12-31"),
      description: "テスト交換商品です",
      notice: "注意事項です",
    };

    const result = await createPointRewardAction({ data: testData });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("必須項目が不足している場合はエラーが発生する", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUser);

    const result = await createPointRewardAction({
      //@ts-ignore
      data: {
        name: "テスト交換商品",
        createdByMerchantId: testMerchant.id,
        rewardEndAt: new Date("2024-12-31"),
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});

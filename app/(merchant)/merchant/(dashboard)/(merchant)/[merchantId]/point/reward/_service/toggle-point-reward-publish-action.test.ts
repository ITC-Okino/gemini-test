import { db, pointRewards } from "@/db";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { ActiveStatusEnum } from "@/db/schema/user.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { PublishPointRewardModelType } from "./models";
import { togglePointRewardPublishAction } from "./toggle-point-reward-publish-action";

describe("togglePointRewardPublishAction", { sequential: true }, async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();
  const inactiveMerchant = await generateTestMerchant({
    status: ActiveStatusEnum.INACTIVE,
  });

  // テストユーザーの生成
  const testUser = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用のポイント交換商品を作成
  const testPointReward = await generateTestPointReward({
    merchantId: testMerchant.id,
    category: PointRewardCategoryEnum.COUPON,
    createdByMerchantId: testMerchant.id,
  });

  // 非アクティブな加盟店のポイント交換商品
  const inactiveMerchantPointReward = await generateTestPointReward({
    merchantId: inactiveMerchant.id,
    category: PointRewardCategoryEnum.COUPON,
    status: ActiveStatusEnum.INACTIVE,
    createdByMerchantId: inactiveMerchant.id,
  });

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にポイント交換商品の公開状態を変更できる", async () => {
    mockCheckCurrentUser(testUser);

    const testData: PublishPointRewardModelType = {
      id: testPointReward.id,
      merchantId: testMerchant.id,
      published: true,
    };

    const result = await togglePointRewardPublishAction({ data: testData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.name).toBe(testPointReward.name);

    // データベースに正しく保存されたか確認
    const [updatedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testPointReward.id))
      .limit(1);

    expect(updatedReward).toBeDefined();
    expect(updatedReward.status).toBe(ActiveStatusEnum.ACTIVE);

    // 非公開に戻す
    const unpublishData: PublishPointRewardModelType = {
      id: testPointReward.id,
      merchantId: testMerchant.id,
      published: false,
    };

    const unpublishResult = await togglePointRewardPublishAction({
      data: unpublishData,
    });

    expect(unpublishResult.ok).toBe(true);
    if (!unpublishResult.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // データベースに正しく保存されたか確認
    const [unpublishedReward] = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testPointReward.id))
      .limit(1);

    expect(unpublishedReward).toBeDefined();
    expect(unpublishedReward.status).toBe(ActiveStatusEnum.INACTIVE);
  });

  it("自治体担当者はポイント交換商品の公開状態を変更できない", async () => {
    // テストユーザーの生成
    const providerUser = await generateTestUserWithProvider({
      role: "MEMBER",
    });
    mockCheckCurrentUser(providerUser);

    const testData: PublishPointRewardModelType = {
      id: testPointReward.id,
      merchantId: testMerchant.id,
      published: true,
    };

    const result = await togglePointRewardPublishAction({ data: testData });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("非アクティブな加盟店のクーポン/体験は公開できない", async () => {
    mockCheckCurrentUser(testUser);

    const testData: PublishPointRewardModelType = {
      id: inactiveMerchantPointReward.id,
      merchantId: inactiveMerchant.id,
      published: true,
    };

    const result = await togglePointRewardPublishAction({ data: testData });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("存在しないポイント交換商品は公開できない", async () => {
    mockCheckCurrentUser(testUser);

    const testData: PublishPointRewardModelType = {
      id: "non-existent-id",
      merchantId: testMerchant.id,
      published: true,
    };

    const result = await togglePointRewardPublishAction({ data: testData });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});

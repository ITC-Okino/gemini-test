import { getId } from "@/core/lib/utils/id";
import { db, pointRewards } from "@/db";
import {
  PointRewardApplicationStatusEnum,
  PointRewardCategoryEnum,
  PointRewardStatusEnum,
} from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { rejectPointRewardAction } from "./reject-point-reward-action";

describe("rejectPointRewardAction", { sequential: true }, async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // 自治体管理者ユーザーを作成
  const testProviderAdminUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  // 自治体メンバーユーザーを作成
  const testProviderMemberUser = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("自治体管理者は正常にポイント交換商品の申請を却下できる", async () => {
    // テスト用のポイント交換商品を作成（申請中のステータス）
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      applicationStatus: PointRewardApplicationStatusEnum.PENDING,
      createdByMerchantId: testMerchant.id,
      status: PointRewardStatusEnum.INACTIVE,
    });

    mockCheckCurrentUser(testProviderAdminUser);

    const rejectionReason = "商品の内容が不適切です。";
    const result = await rejectPointRewardAction({
      merchantId: testMerchant.id,
      pointRewardId: testReward.id,
      rejectionReason,
    });

    expect(result.ok).toBe(true);
    expect(result.data?.id).toBe(testReward.id);

    // データベースが正しく更新されたか確認
    const updatedReward = await db
      .select()
      .from(pointRewards)
      .where(eq(pointRewards.id, testReward.id))
      .limit(1)
      .get();

    expect(updatedReward).toBeDefined();
    expect(updatedReward).toMatchObject({
      applicationStatus: PointRewardApplicationStatusEnum.REJECTED,
      rejectionReason,
      status: PointRewardStatusEnum.INACTIVE,
    });
  });

  it("自治体管理者より下位権限のユーザーはポイント交換商品の申請を却下できない", async () => {
    // テスト用のポイント交換商品を作成（申請中のステータス）
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      applicationStatus: PointRewardApplicationStatusEnum.PENDING,
      createdByMerchantId: testMerchant.id,
      status: PointRewardStatusEnum.INACTIVE,
    });

    mockCheckCurrentUser(testProviderMemberUser);

    const result = await rejectPointRewardAction({
      merchantId: testMerchant.id,
      pointRewardId: testReward.id,
      rejectionReason: "却下理由",
    });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("存在しないポイント交換商品IDの場合はエラーになる", async () => {
    mockCheckCurrentUser(testProviderAdminUser);

    const nonExistentId = `test_${getId()}`;
    const result = await rejectPointRewardAction({
      merchantId: testMerchant.id,
      pointRewardId: nonExistentId,
      rejectionReason: "却下理由",
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });

  it("申請中でないポイント交換商品は却下できない", async () => {
    // テスト用のポイント交換商品を作成（下書きステータス）
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.COUPON,
      merchantId: testMerchant.id,
      applicationStatus: PointRewardApplicationStatusEnum.DRAFT,
      createdByMerchantId: testMerchant.id,
      status: PointRewardStatusEnum.INACTIVE,
    });

    mockCheckCurrentUser(testProviderAdminUser);

    const result = await rejectPointRewardAction({
      merchantId: testMerchant.id,
      pointRewardId: testReward.id,
      rejectionReason: "却下理由",
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});

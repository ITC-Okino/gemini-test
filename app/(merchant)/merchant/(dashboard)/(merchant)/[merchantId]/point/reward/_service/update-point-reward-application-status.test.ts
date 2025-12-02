import { getId } from "@/core/lib/utils/id";
import { db, pointRewards } from "@/db";
import {
  PointRewardApplicationStatusEnum,
  PointRewardCategoryEnum,
} from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { updatePointRewardToApplicationStatusAction } from "./update-point-reward-application-status";

describe(
  "updatePointRewardToApplicationStatusAction",
  { sequential: true },
  async () => {
    afterAll(() => {
      // モックのリセット
      vi.resetAllMocks();
    });

    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    const testMerchantUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });

    it("正常にポイント交換商品の申請ステータスが更新される", async () => {
      // テスト用のポイント交換商品を作成
      const testReward = await generateTestPointReward({
        merchantId: testMerchant.id,
        category: PointRewardCategoryEnum.COUPON,
        requiredPoint: 100,
        limitCount: 100,
        createdByMerchantId: testMerchant.id,
        applicationStatus: PointRewardApplicationStatusEnum.DRAFT,
      });

      mockCheckCurrentUser(testMerchantUser);

      const result = await updatePointRewardToApplicationStatusAction({
        merchantId: testMerchant.id,
        pointRewardId: testReward.id,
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
      expect(updatedReward?.applicationStatus).toBe(
        PointRewardApplicationStatusEnum.PENDING,
      );
    });

    it("自治体メンバーはポイント交換商品の申請ステータスを更新できない", async () => {
      // テスト用のポイント交換商品を作成
      const testReward = await generateTestPointReward({
        merchantId: testMerchant.id,
        category: PointRewardCategoryEnum.COUPON,
      });

      // テストユーザーの生成
      const testProviderUser = await generateTestUserWithProvider({
        role: "MEMBER",
      });
      mockCheckCurrentUser(testProviderUser);

      const result = await updatePointRewardToApplicationStatusAction({
        merchantId: testMerchant.id,
        pointRewardId: testReward.id,
      });

      // 正常終了しないこと
      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    });

    it("存在しないポイント交換商品IDの場合はエラーになる", async () => {
      mockCheckCurrentUser(testMerchantUser);

      const nonExistentId = `test_${getId()}`;
      const result = await updatePointRewardToApplicationStatusAction({
        merchantId: testMerchant.id,
        pointRewardId: nonExistentId,
      });

      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("ポイント交換商品が見つかりません");
    });

    it("申請者が自分の加盟店でない場合はエラーになる", async () => {
      // 加盟店を作成
      const testMerchant2 = await generateTestMerchant();

      // テスト用のポイント交換商品を作成
      const testReward = await generateTestPointReward({
        merchantId: testMerchant.id,
        category: PointRewardCategoryEnum.COUPON,
      });

      mockCheckCurrentUser(testMerchantUser);

      const result = await updatePointRewardToApplicationStatusAction({
        merchantId: testMerchant2.id,
        pointRewardId: testReward.id,
      });

      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    });
  },
);

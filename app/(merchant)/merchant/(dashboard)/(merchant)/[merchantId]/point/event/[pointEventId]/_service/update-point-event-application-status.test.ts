import { getId } from "@/core/lib/utils/id";
import { db, pointEvents } from "@/db";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointCategory } from "@/tests/generators/generate-test-point-category";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { updatePointEventToApplicationStatusAction } from "./update-point-event-application-status";

describe(
  "updatePointEventToApplicationStatusAction",
  { sequential: true },
  async () => {
    afterAll(() => {
      // モックのリセット
      vi.resetAllMocks();
    });

    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    // テスト用のポイントカテゴリを作成
    const testPointCategory = await generateTestPointCategory();

    // テスト用のポイントイベントを作成
    const testEvent = await generateTestPointEvent({
      merchantId: testMerchant.id,
      pointCategoryId: testPointCategory.id,
      rewardPoint: 100,
      limitPoint: 100,
      applicationStatus: "DRAFT",
    });

    const testMerchantUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });

    it("正常にポイントイベントの申請ステータスが更新される", async () => {
      mockCheckCurrentUser(testMerchantUser);

      const result = await updatePointEventToApplicationStatusAction({
        merchantId: testMerchant.id,
        pointEventId: testEvent.id,
      });

      expect(result.ok).toBe(true);
      expect(result.data?.id).toBe(testEvent.id);

      // データベースが正しく更新されたか確認
      const updatedEvent = await db
        .select()
        .from(pointEvents)
        .where(eq(pointEvents.id, testEvent.id))
        .limit(1)
        .get();

      expect(updatedEvent).toBeDefined();
      expect(updatedEvent?.applicationStatus).toBe(
        PointEventApplicationStatusEnum.PENDING,
      );
    });

    it("自治体メンバーはポイントイベントの申請ステータスを更新できない", async () => {
      // テストユーザーの生成
      const testProviderUser = await generateTestUserWithProvider({
        role: "MEMBER",
      });
      mockCheckCurrentUser(testProviderUser);

      const result = await updatePointEventToApplicationStatusAction({
        merchantId: testMerchant.id,
        pointEventId: testEvent.id,
      });

      // 正常終了しないこと
      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    });

    it("存在しないポイントイベントIDの場合はエラーになる", async () => {
      mockCheckCurrentUser(testMerchantUser);

      const nonExistentId = `test_${getId()}`;
      const result = await updatePointEventToApplicationStatusAction({
        merchantId: testMerchant.id,
        pointEventId: nonExistentId,
      });

      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    });

    it("申請者が自分の加盟店でない場合はエラーになる", async () => {
      // 加盟店を作成
      const testMerchant2 = await generateTestMerchant();

      //  ポイントイベントを作成
      const testEvent2 = await generateTestPointEvent({
        merchantId: testMerchant2.id,
        pointCategoryId: testPointCategory.id,
        rewardPoint: 100,
        limitPoint: 100,
      });

      mockCheckCurrentUser(testMerchantUser);

      const result = await updatePointEventToApplicationStatusAction({
        merchantId: testMerchant2.id,
        pointEventId: testEvent2.id,
      });

      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    });
  },
);

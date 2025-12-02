import { getId } from "@/core/lib/utils/id";
import { db, pointEvents } from "@/db";
import { PointEventApplicationStatusEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointCategory } from "@/tests/generators/generate-test-point-category";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { updatePointEventToApprovalStatusAction } from "./update-point-event-application-status-action";

describe(
  "updatePointEventToApprovalStatusAction",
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

    // テスト用のポイントイベントを作成（申請中のステータス）
    const testEvent = await generateTestPointEvent({
      merchantId: testMerchant.id,
      pointCategoryId: testPointCategory.id,
      rewardPoint: 100,
      limitPoint: 100,
      applicationStatus: PointEventApplicationStatusEnum.PENDING,
    });

    // 自治体管理者ユーザーを作成
    const testProviderAdminUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });

    // 自治体メンバーユーザーを作成
    const testProviderMemberUser = await generateTestUserWithProvider({
      role: "MEMBER",
    });

    it("自治体管理者は正常にポイントイベントの申請ステータスを承認できる", async () => {
      mockCheckCurrentUser(testProviderAdminUser);

      const result = await updatePointEventToApprovalStatusAction({
        merchantId: testMerchant.id,
        pointEventId: testEvent.id,
        applicationStatus: PointEventApplicationStatusEnum.APPROVED,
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
        PointEventApplicationStatusEnum.APPROVED,
      );
    });

    it("自治体管理者は正常にポイントイベントの申請ステータスを却下できる", async () => {
      // テスト用のポイントイベントを作成（申請中のステータス）
      const testEvent2 = await generateTestPointEvent({
        merchantId: testMerchant.id,
        pointCategoryId: testPointCategory.id,
        rewardPoint: 100,
        limitPoint: 100,
        applicationStatus: PointEventApplicationStatusEnum.PENDING,
      });

      mockCheckCurrentUser(testProviderAdminUser);

      const result = await updatePointEventToApprovalStatusAction({
        merchantId: testMerchant.id,
        pointEventId: testEvent2.id,
        applicationStatus: PointEventApplicationStatusEnum.REJECTED,
      });

      expect(result.ok).toBe(true);
      expect(result.data?.id).toBe(testEvent2.id);

      // データベースが正しく更新されたか確認
      const updatedEvent = await db
        .select()
        .from(pointEvents)
        .where(eq(pointEvents.id, testEvent2.id))
        .limit(1)
        .get();

      expect(updatedEvent).toBeDefined();
      expect(updatedEvent?.applicationStatus).toBe(
        PointEventApplicationStatusEnum.REJECTED,
      );
    });

    it("自治体管理者より下位権限のユーザーはポイントイベントの申請ステータスを更新できない", async () => {
      // テスト用のポイントイベントを作成（申請中のステータス）
      const testEvent3 = await generateTestPointEvent({
        merchantId: testMerchant.id,
        pointCategoryId: testPointCategory.id,
        rewardPoint: 100,
        limitPoint: 100,
        applicationStatus: PointEventApplicationStatusEnum.PENDING,
      });

      mockCheckCurrentUser(testProviderMemberUser);

      const result = await updatePointEventToApprovalStatusAction({
        merchantId: testMerchant.id,
        pointEventId: testEvent3.id,
        applicationStatus: PointEventApplicationStatusEnum.APPROVED,
      });

      // 正常終了しないこと
      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    });

    it("存在しないポイントイベントIDの場合はエラーになる", async () => {
      mockCheckCurrentUser(testProviderAdminUser);

      const nonExistentId = `test_${getId()}`;
      const result = await updatePointEventToApprovalStatusAction({
        merchantId: testMerchant.id,
        pointEventId: nonExistentId,
        applicationStatus: PointEventApplicationStatusEnum.APPROVED,
      });

      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    });

    it("申請中でないポイントイベントは更新できない", async () => {
      // テスト用のポイントイベントを作成（下書きステータス）
      const testEvent5 = await generateTestPointEvent({
        merchantId: testMerchant.id,
        pointCategoryId: testPointCategory.id,
        rewardPoint: 100,
        limitPoint: 100,
        applicationStatus: PointEventApplicationStatusEnum.DRAFT,
      });

      mockCheckCurrentUser(testProviderAdminUser);

      const result = await updatePointEventToApprovalStatusAction({
        merchantId: testMerchant.id,
        pointEventId: testEvent5.id,
        applicationStatus: PointEventApplicationStatusEnum.APPROVED,
      });

      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    });
  },
);

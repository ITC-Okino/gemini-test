import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import { db, pointCategories, pointEvents } from "@/db";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdatePointEventAfterApprovalModelType } from "./model";
import { updatePointEventAfterApprovalAction } from "./update-point-event-after-approval-action";

describe(
  "updatePointEventAfterApprovalAction",
  { sequential: true },
  async () => {
    afterAll(() => {
      // モックのリセット
      vi.resetAllMocks();
    });

    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    // テスト用のポイントカテゴリを作成
    const categoryName = `テストカテゴリ${getId()}`;
    const [testCategory] = await db
      .insert(pointCategories)
      .values({
        name: categoryName,
        description: "テスト用のカテゴリです",
        displayOrder: 0,
      })
      .returning();

    // テスト用のポイントイベントを作成（承認済み）
    const testEvent = await generateTestPointEvent({
      pointCategoryId: testCategory.id,
      rewardPoint: 100,
      limitPoint: 1000,
      pointCondition: PointEventPointConditionEnum.ONCE_PER_DAY,
      latitude: 35.6895,
      longitude: 139.6917,
      merchantId: testMerchant.id,
      applicationStatus: "APPROVED",
    });

    it("承認後のポイントイベントの有効期間が正常に更新される", async () => {
      // テストユーザーの生成
      const testUser = await generateTestUserWithMerchant({
        merchantId: testMerchant.id,
      });

      mockCheckCurrentUser(testUser);

      const updateData: UpdatePointEventAfterApprovalModelType = {
        id: testEvent.id,
        merchantId: testMerchant.id,
        validPeriod: {
          validFrom: new Date("2024-02-01T00:00:00.000Z"),
          validTo: new Date("2024-11-30T23:59:59.999Z"),
        },
      };

      const result = await updatePointEventAfterApprovalAction({
        data: updateData,
      });

      expect(result.ok).toBe(true);

      // データベースが正しく更新されたか確認
      const [updatedEvent] = await db
        .select()
        .from(pointEvents)
        .where(eq(pointEvents.id, testEvent.id))
        .limit(1);

      expect(updatedEvent).toBeDefined();
      expect(updatedEvent.validFrom).toStrictEqual(
        DateTime.fromJSDate(updateData.validPeriod?.validFrom as Date)
          .startOf("day")
          .toJSDate(),
      );
      expect(updatedEvent.validTo).toStrictEqual(
        DateTime.fromJSDate(updateData.validPeriod?.validTo as Date)
          .endOf("day")
          .toJSDate(),
      );
    });

    it("有効期間の開始日が終了日よりも後の場合はエラーになる", async () => {
      // テストユーザーの生成
      const testUser = await generateTestUserWithMerchant({
        merchantId: testMerchant.id,
      });

      mockCheckCurrentUser(testUser);

      const updateData: UpdatePointEventAfterApprovalModelType = {
        id: testEvent.id,
        merchantId: testMerchant.id,
        validPeriod: {
          validFrom: new Date("2024-12-01T00:00:00.000Z"),
          validTo: new Date("2024-11-30T23:59:59.999Z"),
        },
      };

      const result = await updatePointEventAfterApprovalAction({
        data: updateData,
      });

      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("有効期間が不正です。");
    });

    it("自治体メンバーはポイントイベントを更新できない", async () => {
      // テストユーザーの生成
      const testUser = await generateTestUserWithProvider({
        role: "MEMBER",
      });
      mockCheckCurrentUser(testUser);

      const updateData: UpdatePointEventAfterApprovalModelType = {
        id: testEvent.id,
        merchantId: testMerchant.id,
        validPeriod: {
          validFrom: new Date("2024-02-01T00:00:00.000Z"),
          validTo: new Date("2024-11-30T23:59:59.999Z"),
        },
      };

      const result = await updatePointEventAfterApprovalAction({
        data: updateData,
      });

      // 正常終了しないこと
      expect(result.ok).toBe(false);
      if (result.ok) {
        throw new Error("result.ok is true");
      }
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    });
  },
);

import { db, pointEvents } from "@/db";
import { ProcessStatusEnum } from "@/db/enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPayment } from "@/tests/generators/generate-test-payment";
import { generateTestPaymentOrder } from "@/tests/generators/generate-test-payment-order";
import { generateTestPointCategory } from "@/tests/generators/generate-test-point-category";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestPointEventLocation } from "@/tests/generators/generate-test-point-event-location";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { deletePointEventAction } from "./delete-point-event-action";

describe("deletePointEventAction", async () => {
  // テスト用の自治体管理者
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  // テスト用のポイントカテゴリ
  const testPointCategory = await generateTestPointCategory();

  const testMerchant = await generateTestMerchant();
  const testMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常にポイントイベントを削除できること（自治体管理者）", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const testPointEvent = await generateTestPointEvent({
      pointCategoryId: testPointCategory.id,
      rewardPoint: 100,
      limitPoint: 100,
    });

    const result = await deletePointEventAction({
      data: {
        id: testPointEvent.id,
      },
    });

    expect(result.ok).toBe(true);

    // ポイントイベントが削除されたことを確認
    const deletedPointEvent = await db
      .select()
      .from(pointEvents)
      .where(eq(pointEvents.id, testPointEvent.id))
      .get();
    expect(deletedPointEvent).toBeUndefined();
  });

  it("正常にポイントイベントを削除できること（加盟店管理者）", async () => {
    mockCheckCurrentUser(testMerchantAdmin);

    const testPointEvent = await generateTestPointEvent({
      pointCategoryId: testPointCategory.id,
      rewardPoint: 100,
      limitPoint: 100,
      merchantId: testMerchant.id,
    });

    const result = await deletePointEventAction({
      data: {
        id: testPointEvent.id,
      },
      merchantId: testMerchant.id,
    });

    expect(result.ok).toBe(true);

    // ポイントイベントが削除されたことを確認
    const deletedPointEvent = await db
      .select()
      .from(pointEvents)
      .where(eq(pointEvents.id, testPointEvent.id))
      .get();
    expect(deletedPointEvent).toBeUndefined();
  });

  it("獲得実績が存在する場合、ポイントイベントを削除できないこと", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    // テスト用のユーザーアカウントを作成
    const testUserAccount = await generateTestUserWithAccount();

    const testPointEvent = await generateTestPointEvent({
      pointCategoryId: testPointCategory.id,
      rewardPoint: 100,
      limitPoint: 100,
    });

    const testPaymentOrder = await generateTestPaymentOrder({
      userAccountId: testUserAccount.userAccount.id,
    });

    const testPointEventLocation = await generateTestPointEventLocation({
      pointEventId: testPointEvent.id,
    });

    // 獲得実績を作成
    await generateTestPayment({
      type: "POINT_EVENT",
      status: ProcessStatusEnum.SUCCESS,
      price: testPointEvent.rewardPoint,
      userAccountId: testUserAccount.userAccount.id,
      paymentOrderId: testPaymentOrder.id,
      pointEventId: testPointEvent.id,
      pointEventLocationId: testPointEventLocation.id,
    });

    const result = await deletePointEventAction({
      data: {
        id: testPointEvent.id,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("ポイントイベントの削除に失敗しました");
    }

    // ポイントイベントが削除されていないことを確認
    const pointEvent = await db
      .select()
      .from(pointEvents)
      .where(eq(pointEvents.id, testPointEvent.id))
      .get();
    expect(pointEvent).not.toBeUndefined();
  });

  it("自治体管理者が加盟店が登録したポイントイベントを削除しようとした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithProviderAdmin);

    const testPointEvent = await generateTestPointEvent({
      pointCategoryId: testPointCategory.id,
      rewardPoint: 100,
      limitPoint: 100,
      merchantId: testMerchant.id,
    });

    const result = await deletePointEventAction({
      data: {
        id: testPointEvent.id,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("ポイントイベントの削除に失敗しました");
    }
  });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    // 下位権限チェック用のテスト自治体担当者
    const testUserWithProviderMember = await generateTestUserWithProvider({
      role: "MEMBER",
    });

    mockCheckCurrentUser(testUserWithProviderMember);

    const testPointEvent = await generateTestPointEvent({
      pointCategoryId: testPointCategory.id,
      rewardPoint: 100,
      limitPoint: 100,
    });

    const result = await deletePointEventAction({
      data: {
        id: testPointEvent.id,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("ポイントイベントの削除に失敗しました");
    }

    // ポイントイベントが削除されていないことを確認
    const pointEvent = await db
      .select()
      .from(pointEvents)
      .where(eq(pointEvents.id, testPointEvent.id))
      .get();
    expect(pointEvent).not.toBeUndefined();
  });
});

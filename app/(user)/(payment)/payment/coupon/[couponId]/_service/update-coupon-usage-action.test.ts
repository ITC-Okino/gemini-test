import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { DateTime } from "@/core/lib/date";
import { db, merchantCouponUsages } from "@/db";
import { ActiveStatusEnum } from "@/db/enum";
import {
  CouponStatusEnum,
  MerchantCouponUsageStatusEnum,
} from "@/db/schema/coupon.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantCoupon } from "@/tests/generators/generate-test-merchant-coupon";
import { generateTestMerchantCouponUsage } from "@/tests/generators/generate-test-merchant-coupon-usage";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateCouponUsageModelType } from "./models";
import { updateCouponUsageAction } from "./update-coupon-usage-action";

describe("updateCouponUsageAction", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant({
    status: ActiveStatusEnum.ACTIVE,
  });

  // テスト用の店舗を作成
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
    status: ActiveStatusEnum.ACTIVE,
    published: true,
  });

  // テスト用のクーポンを作成
  const testCoupon = await generateTestMerchantCoupon({
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    status: CouponStatusEnum.ACTIVE,
    expiresAt: DateTime.now().plus({ days: 30 }).toJSDate(),
  });

  // テスト用のクーポン利用履歴を作成
  const testCouponUsage = await generateTestMerchantCouponUsage({
    merchantCouponId: testCoupon.id,
    userAccountId: testUserWithAccount.userAccount.id,
    name: testCoupon.name,
    merchantStoreName: testStore.name,
    discountAmount: testCoupon.discountAmount,
    status: MerchantCouponUsageStatusEnum.UNUSED,
  });

  const updateCouponUsageInput: UpdateCouponUsageModelType = {
    merchantCouponUsageId: testCouponUsage.id,
  };

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("正常にクーポンを利用済みに更新できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await updateCouponUsageAction({
      data: updateCouponUsageInput,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toMatchObject({
        id: testCouponUsage.id,
      });

      // データベースが正しく更新されているか確認
      const updatedUsage = await db
        .select()
        .from(merchantCouponUsages)
        .where(eq(merchantCouponUsages.id, testCouponUsage.id))
        .get();

      expect(updatedUsage).toMatchObject({
        id: testCouponUsage.id,
        status: MerchantCouponUsageStatusEnum.USED,
        usedAt: expect.any(Date),
      });
    }
  });

  it("権限のないユーザーがクーポン利用履歴を更新しようとするとエラーになること", async () => {
    const unauthorizedUser = await generateTestUserWithAccount();
    mockCheckUserWithAccount(unauthorizedUser);

    const result = await updateCouponUsageAction({
      data: updateCouponUsageInput,
    });

    expect(result.ok).toBe(false);
  });

  it("存在しないクーポン利用履歴を更新しようとするとエラーになること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const nonExistentData = {
      merchantCouponUsageId: "non-existent-id",
    };

    const result = await updateCouponUsageAction({
      data: nonExistentData,
    });

    expect(result.ok).toBe(false);
  });

  it("利用済みのクーポン利用履歴を更新しようとするとエラーになること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const usedCouponUsage = await generateTestMerchantCouponUsage({
      merchantCouponId: testCoupon.id,
      userAccountId: testUserWithAccount.userAccount.id,
      name: testCoupon.name,
      merchantStoreName: testStore.name,
      discountAmount: testCoupon.discountAmount,
      status: MerchantCouponUsageStatusEnum.USED,
    });

    const result = await updateCouponUsageAction({
      data: {
        merchantCouponUsageId: usedCouponUsage.id,
      },
    });

    expect(result.ok).toBe(false);
  });

  it("有効期限が切れたクーポンを更新しようとするとエラーになること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const expiredCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      status: CouponStatusEnum.ACTIVE,
      expiresAt: DateTime.now().minus({ days: 1 }).toJSDate(),
    });

    const expiredCouponUsage = await generateTestMerchantCouponUsage({
      merchantCouponId: expiredCoupon.id,
      userAccountId: testUserWithAccount.userAccount.id,
      name: expiredCoupon.name,
      merchantStoreName: testStore.name,
      discountAmount: expiredCoupon.discountAmount,
      status: MerchantCouponUsageStatusEnum.UNUSED,
    });

    const result = await updateCouponUsageAction({
      data: {
        merchantCouponUsageId: expiredCouponUsage.id,
      },
    });

    expect(result.ok).toBe(false);
  });
});

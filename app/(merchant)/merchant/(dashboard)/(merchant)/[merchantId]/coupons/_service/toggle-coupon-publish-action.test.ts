import { getId } from "@/core/lib/utils/id";
import { db, merchantCoupons } from "@/db";
import { CouponStatusEnum } from "@/db/schema/coupon.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { and, eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { toggleCouponPublishAction } from "./toggle-coupon-publish-action";

describe("toggleCouponPublishAction", { sequential: true }, async () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  const testMerchant = await generateTestMerchant();

  it("正常にクーポンのステータスが切り替えられる", async () => {
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUser);

    // テスト用のクーポンを作成
    const [testCoupon] = await db
      .insert(merchantCoupons)
      .values({
        name: `テストクーポン${getId()}`,
        type: "DISPLAY",
        discountAmount: 1000,
        description: "テストクーポンの説明",
        expiresAt: new Date("2025-12-31"),
        merchantId: testMerchant.id,
        status: CouponStatusEnum.INACTIVE,
      })
      .returning();

    // INACTIVEからACTIVEに切り替え
    const result = await toggleCouponPublishAction({
      merchantId: testMerchant.id,
      merchantCouponId: testCoupon.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data?.status).toBe(CouponStatusEnum.ACTIVE);

    // データベースが正しく更新されたか確認
    const [updatedCoupon] = await db
      .select()
      .from(merchantCoupons)
      .where(
        and(
          eq(merchantCoupons.id, testCoupon.id),
          eq(merchantCoupons.merchantId, testMerchant.id),
        ),
      )
      .limit(1);

    expect(updatedCoupon).toBeDefined();
    expect(updatedCoupon.status).toBe(CouponStatusEnum.ACTIVE);

    // ACTIVEからINACTIVEに切り替え
    const result2 = await toggleCouponPublishAction({
      merchantId: testMerchant.id,
      merchantCouponId: testCoupon.id,
    });

    expect(result2.ok).toBe(true);
    if (!result2.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result2.data?.status).toBe(CouponStatusEnum.INACTIVE);
  });

  it("存在しないクーポンIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUser);

    const result = await toggleCouponPublishAction({
      merchantId: testMerchant.id,
      merchantCouponId: "non-existent-id",
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause?.title).toBe("クーポンが見つかりません");
  });

  it("異なる加盟店のクーポンは更新できない", async () => {
    const testAnotherMerchant = await generateTestMerchant();
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    const anotherTestUser = await generateTestUserWithMerchant({
      merchantId: testAnotherMerchant.id,
    });
    mockCheckCurrentUser(testUser);

    // 別の加盟店のテスト用クーポンを作成
    const [testCoupon] = await db
      .insert(merchantCoupons)
      .values({
        name: `テストクーポン${getId()}`,
        type: "DISPLAY",
        discountAmount: 1000,
        description: "テストクーポンの説明",
        expiresAt: new Date("2025-12-31"),
        merchantId: testAnotherMerchant.id,
        status: CouponStatusEnum.INACTIVE,
      })
      .returning();

    const result = await toggleCouponPublishAction({
      merchantId: anotherTestUser.merchantMember.merchant.id,
      merchantCouponId: testCoupon.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result).toMatchObject({
      cause: {
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
        title: "想定外のエラーが発生しました",
      },
      ok: false,
    });
  });
});

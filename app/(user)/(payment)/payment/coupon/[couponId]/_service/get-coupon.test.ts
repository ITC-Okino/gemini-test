import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { DateTime } from "@/core/lib/date";
import { ActiveStatusEnum } from "@/db/enum";
import { CouponStatusEnum } from "@/db/schema/coupon.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantCoupon } from "@/tests/generators/generate-test-merchant-coupon";
import { generateTestMerchantCouponUsage } from "@/tests/generators/generate-test-merchant-coupon-usage";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getCoupon } from "./get-coupon";

describe("getCoupon", async () => {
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
    expiresAt: DateTime.now().plus({ days: 30 }).toJSDate(), // 30日後
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  it("クーポンの詳細情報を正常に取得できること（未獲得）", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await getCoupon(testCoupon.id);

    expect(result).toMatchObject({
      id: testCoupon.id,
      name: testCoupon.name,
      description: testCoupon.description,
      discountAmount: testCoupon.discountAmount,
      expiresAt: testCoupon.expiresAt,
      terms: testCoupon.terms,
      notes: testCoupon.notes,
      merchantStoreId: testStore.id,
      store: {
        name: testStore.name,
        genre: testStore.genre,
      },
      usage: null,
    });
  });

  it("クーポンの詳細情報を正常に取得できること（獲得済みかつ利用済み）", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 獲得済みかつ利用済みのクーポンを作成
    const usedCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      status: CouponStatusEnum.ACTIVE,
      expiresAt: DateTime.now().plus({ days: 30 }).toJSDate(),
    });

    // クーポンを獲得
    const testCouponUsage = await generateTestMerchantCouponUsage({
      merchantCouponId: usedCoupon.id,
      userAccountId: testUserWithAccount.userAccount.id,
      name: testUserWithAccount.name ?? "アカウント名",
      merchantStoreName: testStore.name,
      discountAmount: usedCoupon.discountAmount,
      status: "UNUSED",
    });

    const result = await getCoupon(usedCoupon.id);

    expect(result).toMatchObject({
      id: usedCoupon.id,
      name: usedCoupon.name,
      description: usedCoupon.description,
      discountAmount: usedCoupon.discountAmount,
      expiresAt: usedCoupon.expiresAt,
      terms: usedCoupon.terms,
      notes: usedCoupon.notes,
      merchantStoreId: testStore.id,
      store: {
        name: testStore.name,
        genre: testStore.genre,
      },
      usage: {
        id: testCouponUsage.id,
        status: "UNUSED",
      },
    });
  });

  it("クーポンが存在しない場合、nullが返されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await getCoupon("non-existent-coupon-id");

    expect(result).toBeNull();
  });

  it("無効なクーポンの場合、nullが返されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 無効なクーポンを作成
    const inactiveCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      status: CouponStatusEnum.INACTIVE,
      expiresAt: DateTime.now().plus({ days: 30 }).toJSDate(),
    });

    const result = await getCoupon(inactiveCoupon.id);

    expect(result).toBeNull();
  });

  it("有効期限切れのクーポンの場合、nullが返されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 有効期限切れのクーポンを作成
    const expiredCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      status: CouponStatusEnum.ACTIVE,
      expiresAt: DateTime.now().minus({ days: 1 }).toJSDate(), // 1日前
    });

    const result = await getCoupon(expiredCoupon.id);

    expect(result).toBeNull();
  });

  it("非公開の店舗のクーポンの場合、nullが返されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 非公開の店舗を作成
    const unpublishedStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
      published: false,
    });

    // 非公開店舗のクーポンを作成
    const unpublishedStoreCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: unpublishedStore.id,
      status: CouponStatusEnum.ACTIVE,
      expiresAt: DateTime.now().plus({ days: 30 }).toJSDate(),
    });

    const result = await getCoupon(unpublishedStoreCoupon.id);

    expect(result).toBeNull();
  });

  it("無効な店舗のクーポンの場合、nullが返されること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 無効な店舗を作成
    const inactiveStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
      published: true,
    });

    // 無効店舗のクーポンを作成
    const inactiveStoreCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: inactiveStore.id,
      status: CouponStatusEnum.ACTIVE,
      expiresAt: DateTime.now().plus({ days: 30 }).toJSDate(),
    });

    const result = await getCoupon(inactiveStoreCoupon.id);

    expect(result).toBeNull();
  });

  it("未ログインの場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(null);

    await expect(getCoupon(testCoupon.id)).rejects.toThrow();
  });
});

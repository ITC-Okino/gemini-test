import mockGetUserWithAccount from "@/app/(user)/_service/provider/mock/mock-get-user-with-account";
import { ActiveStatusEnum } from "@/db";
import {
  CouponStatusEnum,
  MerchantCouponUsageStatusEnum,
} from "@/db/schema/coupon.enum";
import { MerchantStoreGenreEnum } from "@/db/schema/merchant.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import {
  generateTestMerchantCoupon,
  generateTestMerchantCoupons,
} from "@/tests/generators/generate-test-merchant-coupon";
import { generateTestMerchantCouponUsage } from "@/tests/generators/generate-test-merchant-coupon-usage";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStore } from "./get-store";

describe("getStore", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店データを作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店店舗を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
    genre: MerchantStoreGenreEnum.RESTAURANT,
    status: ActiveStatusEnum.ACTIVE,
    published: true,
  });

  afterEach(async () => {
    vi.resetAllMocks();
  });

  it("店舗情報を正常に取得できること（未ログイン）", async () => {
    // テスト用のクーポンを作成
    const testMerchantCoupons = await generateTestMerchantCoupons(2, () => ({
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
    }));

    // テスト用のクーポン利用履歴を作成（利用済み）
    await generateTestMerchantCouponUsage({
      merchantCouponId: testMerchantCoupons[0].id,
      userAccountId: testUserWithAccount.userAccount.id,
      name: testUserWithAccount.userAccount.name,
      status: MerchantCouponUsageStatusEnum.USED,
    });

    // 未ログイン
    mockGetUserWithAccount(null);

    const result = await getStore({
      storeId: testMerchantStore.id,
    });

    expect(result).toMatchObject({
      store: {
        id: testMerchantStore.id,
        name: testMerchantStore.name,
        genre: testMerchantStore.genre,
        description: testMerchantStore.description,
        zip: testMerchantStore.zip,
        prefecture: testMerchantStore.prefecture,
        city: testMerchantStore.city,
        address1: testMerchantStore.address1,
        latitude: testMerchantStore.latitude,
        longitude: testMerchantStore.longitude,
        googleMapUrl: testMerchantStore.googleMapUrl,
        access: testMerchantStore.access,
        tel: testMerchantStore.tel,
        email: testMerchantStore.email,
        url: testMerchantStore.url,
        closedDay: testMerchantStore.closedDay,
        businessHours: testMerchantStore.businessHours,
      },
      coupons: expect.arrayContaining(
        testMerchantCoupons.map((coupon) => ({
          id: coupon.id,
          name: coupon.name,
          expiresAt: coupon.expiresAt,
        })),
      ),
      isLogin: false,
    });
  });

  it("店舗情報を正常に取得できること（ログイン済み）", async () => {
    // テスト用のクーポンを作成
    const testMerchantCoupons = await generateTestMerchantCoupons(2, () => ({
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
    }));

    // テスト用のクーポン利用履歴を作成（未使用）
    await generateTestMerchantCouponUsage({
      merchantCouponId: testMerchantCoupons[0].id,
      userAccountId: testUserWithAccount.userAccount.id,
      name: testUserWithAccount.userAccount.name,
      status: MerchantCouponUsageStatusEnum.UNUSED,
    });

    // テスト用のクーポン利用履歴を作成（使用済み）
    await generateTestMerchantCouponUsage({
      merchantCouponId: testMerchantCoupons[1].id,
      userAccountId: testUserWithAccount.userAccount.id,
      name: testUserWithAccount.userAccount.name,
      status: MerchantCouponUsageStatusEnum.USED,
    });

    // 使用済みのクーポンを除外
    testMerchantCoupons.splice(1, 1);

    mockGetUserWithAccount(testUserWithAccount);

    const result = await getStore({
      storeId: testMerchantStore.id,
    });

    expect(result).toMatchObject({
      store: {
        id: testMerchantStore.id,
        name: testMerchantStore.name,
        genre: testMerchantStore.genre,
        description: testMerchantStore.description,
        zip: testMerchantStore.zip,
        prefecture: testMerchantStore.prefecture,
        city: testMerchantStore.city,
        address1: testMerchantStore.address1,
        latitude: testMerchantStore.latitude,
        longitude: testMerchantStore.longitude,
        googleMapUrl: testMerchantStore.googleMapUrl,
        access: testMerchantStore.access,
        tel: testMerchantStore.tel,
        email: testMerchantStore.email,
        url: testMerchantStore.url,
        closedDay: testMerchantStore.closedDay,
        businessHours: testMerchantStore.businessHours,
      },
      coupons: expect.arrayContaining(
        testMerchantCoupons.map((coupon) => ({
          id: coupon.id,
          name: coupon.name,
          expiresAt: coupon.expiresAt,
        })),
      ),
      isLogin: true,
    });
  });

  it("ログイン済である場合、利用済みのクーポンは除外されること", async () => {
    // テスト用のクーポンを作成
    const testMerchantCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
    });

    // 利用済みクーポンを作成
    const usedMerchantCoupon = await generateTestMerchantCouponUsage({
      merchantCouponId: testMerchantCoupon.id,
      userAccountId: testUserWithAccount.userAccount.id,
      name: testUserWithAccount.userAccount.name,
      status: MerchantCouponUsageStatusEnum.USED,
    });

    // ログイン
    mockGetUserWithAccount(testUserWithAccount);

    const result = await getStore({
      storeId: testMerchantStore.id,
    });

    // 利用済みクーポンが含まれていないことを確認
    expect(result.coupons).not.toContain(usedMerchantCoupon);
  });

  it("非公開のクーポンは除外されること", async () => {
    mockGetUserWithAccount(testUserWithAccount);

    // 非公開のクーポンを作成
    const inactiveMerchantCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      status: CouponStatusEnum.INACTIVE,
    });

    const result = await getStore({
      storeId: testMerchantStore.id,
    });

    // 非公開のクーポンが含まれていないことを確認
    expect(result.coupons).not.toContain(inactiveMerchantCoupon);
  });

  it("有効期限切れのクーポンは除外されること", async () => {
    mockGetUserWithAccount(testUserWithAccount);

    // 有効期限切れのクーポンを作成
    const expiredMerchantCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testMerchantStore.id,
      expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1日前
    });

    const result = await getStore({
      storeId: testMerchantStore.id,
    });

    // 有効期限切れのクーポンが含まれていないことを確認
    expect(result.coupons).not.toContain(expiredMerchantCoupon);
  });

  it("存在しない店舗IDの場合はエラーをスローすること", async () => {
    mockGetUserWithAccount(testUserWithAccount);

    await expect(
      getStore({
        storeId: "non-existent-id",
      }),
    ).rejects.toThrow();
  });

  it("店舗が非公開の場合はエラーをスローすること", async () => {
    mockGetUserWithAccount(testUserWithAccount);

    const inactiveStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    await expect(
      getStore({
        storeId: inactiveStore.id,
      }),
    ).rejects.toThrow();
  });

  it("店舗のステータスが非アクティブの場合はエラーをスローすること", async () => {
    mockGetUserWithAccount(testUserWithAccount);

    const inactiveStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
    });

    await expect(
      getStore({
        storeId: inactiveStore.id,
      }),
    ).rejects.toThrow();
  });

  it("加盟店のステータスが非アクティブの場合はエラーをスローすること", async () => {
    mockGetUserWithAccount(testUserWithAccount);

    const inactiveMerchant = await generateTestMerchant({
      status: ActiveStatusEnum.INACTIVE,
    });

    const inactiveStore = await generateTestMerchantStore({
      merchantId: inactiveMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
    });

    await expect(
      getStore({
        storeId: inactiveStore.id,
      }),
    ).rejects.toThrow();
  });
});

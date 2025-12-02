import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { ActiveStatusEnum } from "@/db";
import {
  CouponStatusEnum,
  MerchantCouponUsageStatusEnum,
} from "@/db/schema/coupon.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import {
  generateTestMerchantCoupon,
  generateTestMerchantCoupons,
} from "@/tests/generators/generate-test-merchant-coupon";
import { generateTestMerchantCouponUsages } from "@/tests/generators/generate-test-merchant-coupon-usage";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listCoupons } from "./list-coupon";

describe("listCoupons", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の店舗を作成
  const testStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用のクーポンを作成（獲得可能なクーポン）
  const usableCouponsLength = 5;
  const usableCouponsPublishedChangedAts = Array.from(
    { length: usableCouponsLength },
    (_, index) => new Date(Date.now() - index * 30 * 1000 * 60 * 60 * 24),
  );
  const usableCoupons = await generateTestMerchantCoupons(
    usableCouponsLength,
    (index) => ({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      status: CouponStatusEnum.ACTIVE,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      publishedChangedAt: usableCouponsPublishedChangedAts[index],
    }),
  );

  // usableCouponsにusableCouponsPublishedChangedAtsをセット
  for (let i = 0; i < usableCouponsLength; i++) {
    usableCoupons[i].publishedChangedAt = usableCouponsPublishedChangedAts[i];
  }

  // usableCouponsを公開日時の降順でソート
  const sortedUsableCoupons = usableCoupons.sort(
    (a, b) =>
      (b.publishedChangedAt?.getTime() ?? 0) -
      (a.publishedChangedAt?.getTime() ?? 0),
  );

  // テスト用のクーポンを作成（獲得済みのクーポン）
  const unUsableCoupons = await generateTestMerchantCoupons(5, (_) => ({
    merchantId: testMerchant.id,
    merchantStoreId: testStore.id,
    status: CouponStatusEnum.ACTIVE,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  }));

  // テスト用のクーポン利用履歴を作成
  await generateTestMerchantCouponUsages(unUsableCoupons.length, (index) => ({
    merchantCouponId: unUsableCoupons[index].id,
    userAccountId: testUserWithAccount.userAccount.id,
    name: testUserWithAccount.userAccount.name,
    merchantStoreName: testStore.name,
    discountAmount: unUsableCoupons[index].discountAmount,
    status:
      index > 3
        ? MerchantCouponUsageStatusEnum.UNUSED
        : MerchantCouponUsageStatusEnum.USED,
    acquiredAt: new Date(Date.now() - index * 1000 * 60 * 60 * 24),
    usedAt:
      index > 3
        ? undefined
        : new Date(Date.now() - index * 1000 * 60 * 60 * 24),
  }));

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("獲得可能なクーポン一覧を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await listCoupons({
      isUsable: true,
    });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);

    // 獲得済みクーポンが含まれていないことを確認
    expect(
      result.some((coupon) => unUsableCoupons.some((c) => c.id === coupon.id)),
    ).toBe(false);

    // 獲得可能なクーポンが含まれていることを確認
    expect(
      result.some((coupon) => usableCoupons.some((c) => c.id === coupon.id)),
    ).toBe(true);

    // 並び順が公開日時の降順であることを確認
    // sortedUsableCouponsのIDが、resultの中で同じ順序で出現することを確認
    const resultIds = result.map((r) => r.id);
    const sortedUsableCouponIds = sortedUsableCoupons.map((u) => u.id);

    // resultIdsから、sortedUsableCouponIdsに含まれるIDのみを抽出し、その順序を確認
    const filteredResultIds = resultIds.filter((id) =>
      sortedUsableCouponIds.includes(id),
    );
    expect(filteredResultIds).toEqual(sortedUsableCouponIds);

    // 各クーポンの形式が正しいことを確認
    for (const coupon of result) {
      expect(coupon).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        expiresAt: expect.any(Date),
        store: {
          name: expect.any(String),
          genre: expect.any(String),
        },
        // usage: null,
      });
    }
  });

  it("獲得済みクーポン一覧を正常に取得できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await listCoupons({
      isUsable: false,
    });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);

    // 獲得可能なクーポンが含まれていないことを確認
    expect(
      result.some((coupon) => usableCoupons.some((c) => c.id === coupon.id)),
    ).toBe(false);

    // 獲得済みクーポンが含まれていることを確認
    expect(
      result.some((coupon) => unUsableCoupons.some((c) => c.id === coupon.id)),
    ).toBe(true);

    // 並び順
    // 1. ステータスの昇順（UNUSEDが先）
    // 2. 同じステータス内では有効期限の昇順
    for (let i = 0; i < result.length - 1; i++) {
      const current = result[i];
      const next = result[i + 1];

      // 同じステータスの場合は有効期限で比較
      if (current.usage?.status === next.usage?.status) {
        expect(current.expiresAt.getTime()).toBeLessThanOrEqual(
          next.expiresAt.getTime(),
        );
      } else {
        // ステータスが異なる場合、UNUSEDが先に来ることを確認
        if (current.usage?.status === MerchantCouponUsageStatusEnum.UNUSED) {
          expect(next.usage?.status).toBe(MerchantCouponUsageStatusEnum.USED);
        }
      }
    }

    // 各クーポンの形式が正しいことを確認
    for (const coupon of result) {
      expect(coupon).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        expiresAt: expect.any(Date),
        store: {
          name: expect.any(String),
          genre: expect.any(String),
        },
        usage: {
          id: expect.any(String),
          userAccountId: testUserWithAccount.userAccount.id,
          status: expect.any(String),
        },
      });
    }
  });

  it("有効期限切れのクーポンは取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 有効期限切れのテストクーポンを作成
    const expiredCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      status: CouponStatusEnum.ACTIVE,
      expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1日前
    });

    const result = await listCoupons({
      isUsable: true,
    });

    expect(result.some((coupon) => coupon.id === expiredCoupon.id)).toBe(false);
  });

  it("無効なクーポンは取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 無効なテストクーポンを作成
    const inactiveCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: testStore.id,
      status: CouponStatusEnum.INACTIVE,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1日後
    });

    const result = await listCoupons({
      isUsable: true,
    });

    expect(result.some((coupon) => coupon.id === inactiveCoupon.id)).toBe(
      false,
    );
  });

  it("未ログインの場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount(null);

    await expect(
      listCoupons({
        isUsable: true,
      }),
    ).rejects.toThrow();
  });

  it("非公開の加盟店のクーポンは取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 非公開の加盟店を作成
    const unpublishedMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.ACTIVE,
      published: false,
    });

    // 非公開加盟店のクーポンを作成
    const unpublishedMerchantStoreCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: unpublishedMerchantStore.id,
      status: CouponStatusEnum.ACTIVE,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const result = await listCoupons({
      isUsable: true,
    });

    expect(
      result.some((coupon) => coupon.id === unpublishedMerchantStoreCoupon.id),
    ).toBe(false);
  });

  it("非公開の店舗のクーポンは取得されないこと", async () => {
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
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const result = await listCoupons({
      isUsable: true,
    });

    expect(
      result.some((coupon) => coupon.id === unpublishedStoreCoupon.id),
    ).toBe(false);
  });

  it("無効な店舗のクーポンは取得されないこと", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 無効なテスト店舗を作成
    const inactiveStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: ActiveStatusEnum.INACTIVE,
      published: true,
    });

    // 無効な店舗のクーポンを作成
    const inactiveStoreCoupon = await generateTestMerchantCoupon({
      merchantId: testMerchant.id,
      merchantStoreId: inactiveStore.id,
      status: CouponStatusEnum.ACTIVE,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const result = await listCoupons({
      isUsable: true,
    });

    expect(result.some((coupon) => coupon.id === inactiveStoreCoupon.id)).toBe(
      false,
    );
  });
});

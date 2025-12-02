import { DateTime } from "@/core/lib/date";
import {
  db,
  merchantCoupons,
  merchantStoreMembers,
  merchantStores,
} from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { deleteMerchantStoreAction } from "./delete-merchant-store-action";

describe("deleteMerchantStoreAction", async () => {
  const testMerchant = await generateTestMerchant();

  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
  }));

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常に店舗を削除できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const testStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
      status: "INACTIVE",
    });

    const result = await deleteMerchantStoreAction({
      data: {
        id: testStore.id,
        merchantId: testMerchant.id,
      },
    });

    expect(result.ok).toBe(true);

    // 店舗が削除されたことを確認
    const deletedStore = await db
      .select()
      .from(merchantStores)
      .where(eq(merchantStores.id, testStore.id))
      .get();
    expect(deletedStore).toBeUndefined();

    // 店舗メンバーが削除されたことを確認
    const deletedMember = await db
      .select()
      .from(merchantStoreMembers)
      .where(eq(merchantStoreMembers.merchantStoreId, testStore.id))
      .get();
    expect(deletedMember).toBeUndefined();
  });

  it("関連データが存在する場合、店舗を削除できないこと", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const testStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });

    // 加盟店クーポンを作成
    await db.insert(merchantCoupons).values({
      merchantStoreId: testStore.id,
      merchantId: testMerchant.id,
      name: "test-coupon",
      description: "test-coupon-description",
      discountAmount: 1000,
      expiresAt: DateTime.now().plus({ days: 30 }).toJSDate(),
      type: "DISPLAY",
      status: "ACTIVE",
    });

    const result = await deleteMerchantStoreAction({
      data: {
        id: testStore.id,
        merchantId: testMerchant.id,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }

    // 店舗が削除されていないことを確認
    const store = await db
      .select()
      .from(merchantStores)
      .where(eq(merchantStores.id, testStore.id))
      .get();
    expect(store).not.toBeUndefined();
  });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    // 下位権限チェック用のテスト店舗・店舗管理者
    const testLowerMerchantStore = await generateTestMerchantStore({
      merchantId: testMerchant.id,
    });
    const testLowerUserWithMerchantStore =
      await generateTestUserWithMerchantStore({
        merchantStoreId: testLowerMerchantStore.id,
      });

    mockCheckCurrentUser(testLowerUserWithMerchantStore);

    const result = await deleteMerchantStoreAction({
      data: {
        id: testLowerMerchantStore.id,
        merchantId: testMerchant.id,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }

    // 店舗が削除されていないことを確認
    const store = await db
      .select()
      .from(merchantStores)
      .where(eq(merchantStores.id, testLowerMerchantStore.id))
      .get();
    expect(store).not.toBeUndefined();
  });
});

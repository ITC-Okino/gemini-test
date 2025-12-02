import { db, merchantStoreMembers, merchantStores, users } from "@/db";
import { MerchantStoreGenreEnum } from "@/db/schema/merchant.enum";
import { generateTerminalId } from "@/tests/generators/generate-terminal-id";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { randEmail } from "@ngneat/falso";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateMerchantStoreModelType } from "./models";
import { updateMerchantStoreAction } from "./update-merchant-store-action";

describe("updateMerchantStoreAction", async () => {
  const testMerchant = await generateTestMerchant();
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
    name: "Existing Store",
    genre: MerchantStoreGenreEnum.RETAIL,
    description: "An existing store",
    zip: "1234567",
    prefecture: "01",
    city: "Existing City",
    address1: "Existing Address 1",
    googleMapUrl: "https://maps.google.com",
    access: "徒歩10分",
    tel: "0123456789",
    status: "ACTIVE",
  });

  const updatedMerchantStoreInput: UpdateMerchantStoreModelType = {
    id: testMerchantStore.id,
    merchantId: testMerchant.id,
    name: "Updated Store",
    genre: MerchantStoreGenreEnum.RETAIL,
    description: "An updated store",
    address: {
      zip: "7654321",
      prefecture: "01",
      city: "Updated City",
      address1: "Updated Address 1",
    },
    googleMapUrl: "https://maps.google.com/updated",
    mapPosition: {
      latitude: 35.681236,
      longitude: 139.767125,
    },
    access: "徒歩100分",
    tel: "9876543210",
    email: "updated@example.com",
    url: "https://updatedstore.com",
    closedDay: "Monday",
    businessHours: "10:00-19:00",
  };

  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
  }));

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常に店舗を更新できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await updateMerchantStoreAction({
      data: updatedMerchantStoreInput,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toMatchObject({
        id: testMerchantStore.id,
        merchantId: testMerchant.id,
        name: updatedMerchantStoreInput.name,
        status: "ACTIVE",
        genre: updatedMerchantStoreInput.genre,
        description: updatedMerchantStoreInput.description,
        zip: updatedMerchantStoreInput.address?.zip ?? "",
        prefecture: updatedMerchantStoreInput.address?.prefecture ?? "",
        city: updatedMerchantStoreInput.address?.city ?? "",
        address1: updatedMerchantStoreInput.address?.address1 ?? "",
        googleMapUrl: updatedMerchantStoreInput.googleMapUrl,
        latitude: updatedMerchantStoreInput.mapPosition?.latitude,
        longitude: updatedMerchantStoreInput.mapPosition?.longitude,
        access: updatedMerchantStoreInput.access,
        tel: updatedMerchantStoreInput.tel,
        email: updatedMerchantStoreInput.email,
        url: updatedMerchantStoreInput.url,
        closedDay: updatedMerchantStoreInput.closedDay,
        businessHours: updatedMerchantStoreInput.businessHours,
      });
    }
  });

  it("アカウントメールアドレスを更新できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const newAccountEmail = randEmail();
    const updatedStoreData = {
      ...updatedMerchantStoreInput,
      accountEmail: newAccountEmail,
    };

    const result = await updateMerchantStoreAction({
      data: updatedStoreData,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.accountEmail).toBe(newAccountEmail);

      // Check if a new user was created
      const newUser = await db
        .select()
        .from(users)
        .where(eq(users.email, newAccountEmail))
        .get();
      expect(newUser).not.toBeNull();

      // Check if the MerchantStoreMember was updated
      const updatedMerchantStoreMember = await db
        .select({
          user: users,
        })
        .from(merchantStoreMembers)
        .where(eq(merchantStoreMembers.merchantStoreId, testMerchantStore.id))
        .innerJoin(users, eq(users.id, merchantStoreMembers.userId))
        .get();
      expect(updatedMerchantStoreMember?.user.email).toBe(newAccountEmail);
    }
  });

  it("端末IDを更新できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const newTerminalId = generateTerminalId();

    const result = await updateMerchantStoreAction({
      data: {
        ...updatedMerchantStoreInput,
        terminalId: newTerminalId,
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.terminalId).toBe(newTerminalId);

      // データベースが正しく更新されているか確認
      const updatedStore = await db
        .select()
        .from(merchantStores)
        .where(eq(merchantStores.id, testMerchantStore.id))
        .get();
      expect(updatedStore?.terminalId).toBe(newTerminalId);
    }
  });

  // 端末 ID の重複チェックで使用
  const testAlreadyUsedTerminalId = (
    await generateTestMerchantStore({
      merchantId: testMerchant.id,
    })
  ).terminalId;
  it("既に使用されている端末IDで店舗を更新しようとするとエラーになること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await updateMerchantStoreAction({
      data: {
        ...updatedMerchantStoreInput,
        terminalId: testAlreadyUsedTerminalId,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("権限のないユーザーが店舗を更新しようとするとエラーになること", async () => {
    const unauthorizedUser = await generateTestUser({});
    mockCheckCurrentUser(unauthorizedUser);

    const result = await updateMerchantStoreAction({
      data: updatedMerchantStoreInput,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("無効なデータで店舗を更新しようとするとエラーになること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const invalidData = { ...updatedMerchantStoreInput, name: "" };

    const result = await updateMerchantStoreAction({
      data: invalidData as UpdateMerchantStoreModelType,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("存在しない店舗を更新しようとするとエラーになること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const nonExistentData = {
      ...updatedMerchantStoreInput,
      id: "non-existent-id",
    };

    const result = await updateMerchantStoreAction({
      data: nonExistentData,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("無効な加盟店の加盟店メンバーで店舗を更新しようとするとエラーになること", async () => {
    const invalidMerchant = await generateTestMerchant();
    const testUserWithInvalidMerchantAdmin = await generateTestUserWithMerchant(
      {
        merchantId: invalidMerchant.id,
      },
    );
    mockCheckCurrentUser(testUserWithInvalidMerchantAdmin);

    const result = await updateMerchantStoreAction({
      data: updatedMerchantStoreInput,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });
});

import { db, merchantStoreMembers, merchantStores, users } from "@/db";
import { MerchantStoreGenreEnum } from "@/db/schema/merchant.enum";
import { generateTerminalId } from "@/tests/generators/generate-terminal-id";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import mockSendMail from "@/tests/mocks/mock-send-mail";
import { randEmail } from "@ngneat/falso";
import { and, eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createMerchantStoreAction } from "./create-merchant-store-action";
import type { CreateMerchantStoreModelType } from "./models";

// signInActionのモックを追加
vi.mock("@/core/lib/auth/sign-in-action", () => ({
  signInAction: vi.fn().mockResolvedValue({
    ok: true,
    authUrl: "http://example.com/auth",
  }),
}));

// sendMailのモックを追加
vi.mock("@/core/lib/mail/send-mail", () => ({
  sendMail: vi.fn().mockResolvedValue(true),
}));

describe("createMerchantStoreAction", async () => {
  const testMerchant = await generateTestMerchant();

  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  const baseCreateMerchantStoreInput: Omit<
    CreateMerchantStoreModelType,
    "accountEmail" | "terminalId"
  > = {
    merchantId: testMerchant.id,
    name: "Test Store",
    genre: MerchantStoreGenreEnum.RETAIL,
    description: "A test store",
    address: {
      zip: "1234567",
      prefecture: "01",
      city: "Test City",
      address1: "Test Address 1",
    },
    mapPosition: {
      latitude: 35.681236,
      longitude: 139.767125,
    },
    googleMapUrl: "https://maps.google.com",
    access: "徒歩10分",
    tel: "0123456789",
    email: "store@example.com",
    url: "https://teststore.com",
    closedDay: "Sunday",
    businessHours: "9:00-18:00",
  };

  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
  }));

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常に店舗を作成できること", async () => {
    mockSendMail();
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const createMerchantStoreInput = {
      ...baseCreateMerchantStoreInput,
      accountEmail: randEmail(),
      terminalId: generateTerminalId(),
      mapPosition: {
        latitude: 35.681236,
        longitude: 139.767125,
      },
    };
    const result = await createMerchantStoreAction({
      data: createMerchantStoreInput,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toMatchObject({
        merchantId: testMerchant.id,
        name: createMerchantStoreInput.name,
        status: "ACTIVE",
        genre: createMerchantStoreInput.genre,
        description: createMerchantStoreInput.description,
        zip: createMerchantStoreInput.address.zip,
        prefecture: createMerchantStoreInput.address.prefecture,
        city: createMerchantStoreInput.address.city,
        address1: createMerchantStoreInput.address.address1,
        googleMapUrl: createMerchantStoreInput.googleMapUrl,
        latitude: createMerchantStoreInput.mapPosition.latitude,
        longitude: createMerchantStoreInput.mapPosition.longitude,
        access: createMerchantStoreInput.access,
        tel: createMerchantStoreInput.tel,
        email: createMerchantStoreInput.email,
        terminalId: createMerchantStoreInput.terminalId,
        url: createMerchantStoreInput.url,
        closedDay: createMerchantStoreInput.closedDay,
        businessHours: createMerchantStoreInput.businessHours,
        accountEmail: createMerchantStoreInput.accountEmail,
      });

      // ユーザーが作成されたことを確認
      const createdUser = await db
        .select()
        .from(users)
        .where(eq(users.email, createMerchantStoreInput.accountEmail))
        .get();
      expect(createdUser).not.toBeNull();

      // MerchantStoreMemberが作成されたことを確認
      const createdMerchantStoreMember = await db
        .select()
        .from(merchantStoreMembers)
        .where(
          and(
            eq(merchantStoreMembers.merchantStoreId, result.data.id),
            eq(merchantStoreMembers.userId, createdUser!.id),
          ),
        )
        .get();
      expect(createdMerchantStoreMember).not.toBeNull();
    }
  });

  const testExistsUser = await generateTestUser();
  it("既存のユーザーのメールアドレスで店舗を作成できること", async () => {
    mockSendMail();
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const createMerchantStoreInput = {
      ...baseCreateMerchantStoreInput,
      accountEmail: testExistsUser.email,
      terminalId: generateTerminalId(),
    };
    const result = await createMerchantStoreAction({
      data: createMerchantStoreInput,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      // MerchantStoreMemberが作成されたことを確認
      const createdMerchantStoreMember = await db
        .select()
        .from(merchantStoreMembers)
        .where(
          and(
            eq(merchantStoreMembers.merchantStoreId, result.data.id),
            eq(merchantStoreMembers.userId, testExistsUser.id),
          ),
        )
        .get();
      expect(createdMerchantStoreMember).not.toBeNull();
    }
  });

  it("既に使用されている端末IDで店舗を作成しようとするとエラーになること", async () => {
    mockSendMail();
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const alreadyUsedTerminalId = await db
      .select({ terminalId: merchantStores.terminalId })
      .from(merchantStores)
      .where(eq(merchantStores.merchantId, testMerchant.id))
      .get();
    const result = await createMerchantStoreAction({
      data: {
        ...baseCreateMerchantStoreInput,
        accountEmail: randEmail(),
        terminalId: alreadyUsedTerminalId!.terminalId,
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("無効なデータで店舗を作成しようとするとエラーになること", async () => {
    mockSendMail();
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await createMerchantStoreAction({
      data: {
        ...baseCreateMerchantStoreInput,
        name: "",
        accountEmail: randEmail(),
        terminalId: generateTerminalId(),
      },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("無効な加盟店の加盟店メンバーで店舗を作成しようとするとエラーになること", async () => {
    const invalidMerchant = await generateTestMerchant();
    const testUserWithInvalidMerchantAdmin = await generateTestUserWithMerchant(
      {
        merchantId: invalidMerchant.id,
      },
    );
    mockCheckCurrentUser(testUserWithInvalidMerchantAdmin);

    const createMerchantStoreInput = {
      ...baseCreateMerchantStoreInput,
      accountEmail: randEmail(),
      terminalId: generateTerminalId(),
    };

    const result = await createMerchantStoreAction({
      data: createMerchantStoreInput,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  // 下位権限チェック用のテスト店舗・店舗管理者
  const testLowerMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });
  const testLowerUserWithMerchantStore =
    await generateTestUserWithMerchantStore({
      merchantStoreId: testLowerMerchantStore.id,
    });
  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockSendMail();
    mockCheckCurrentUser(testLowerUserWithMerchantStore);

    const createMerchantStoreInput = {
      ...baseCreateMerchantStoreInput,
      accountEmail: testExistsUser.email,
      terminalId: generateTerminalId(),
    };
    const result = await createMerchantStoreAction({
      data: createMerchantStoreInput,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });
});

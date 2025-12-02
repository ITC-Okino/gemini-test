import { db, merchants } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateMerchantModelType } from "./models";
import { updateMerchantAction } from "./update-merchant-action";

describe("updateMerchantAction", async () => {
  // テスト用の加盟店
  const testMerchant = await generateTestMerchant();

  // テスト用の自治体権限が紐づいたユーザー
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の自治体担当者
  const testUserWithProvider = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  const testMerchantUpdateInput: UpdateMerchantModelType = {
    id: testMerchant.id,
    name: "更新されたテスト加盟店",
  };

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("加盟店を正常に更新できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await updateMerchantAction({
      data: testMerchantUpdateInput,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error();

    expect(result.data).toBeDefined();
    expect(result.data).toEqual({
      id: testMerchant.id,
    });

    // データベースが正しく更新されているか確認
    const updatedMerchant = await db
      .select()
      .from(merchants)
      .where(eq(merchants.id, testMerchant.id))
      .get();
    expect(updatedMerchant).toMatchObject({
      name: testMerchantUpdateInput.name,
    });
  });

  it("自治体担当者が加盟店を正常に更新できること", async () => {
    mockCheckCurrentUser(testUserWithProvider);

    const result = await updateMerchantAction({
      data: testMerchantUpdateInput,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error();

    expect(result.data).toBeDefined();
    expect(result.data).toEqual({
      id: testMerchant.id,
    });

    // データベースが正しく更新されているか確認
    const updatedMerchant = await db
      .select()
      .from(merchants)
      .where(eq(merchants.id, testMerchant.id))
      .get();
    expect(updatedMerchant).toMatchObject({
      name: testMerchantUpdateInput.name,
    });
  });

  it("予期せぬフォーマットが含まれる値で、加盟店の作成に失敗すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const invalidTestMerchantUpdateInput = {
      ...testMerchantUpdateInput,
      name: "", // 空の名前は無効
    };

    const result = await updateMerchantAction({
      data: invalidTestMerchantUpdateInput,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error();

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("加盟店の更新に失敗しました");
  });

  it("無効な加盟店メンバーの場合、エラーがスローされること", async () => {
    const invalidTestMerchant = await generateTestMerchant({
      status: "INACTIVE",
    });
    const invalidTestUserWithMerchantAdmin = await generateTestUserWithMerchant(
      {
        merchantId: invalidTestMerchant.id,
      },
    );

    mockCheckCurrentUser(invalidTestUserWithMerchantAdmin);

    const result = await updateMerchantAction({
      data: testMerchantUpdateInput,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error();

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("加盟店の更新に失敗しました");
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

    const result = await updateMerchantAction({
      data: testMerchantUpdateInput,
    });

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error();

    expect(result.cause).toBeDefined();
    expect(result.cause.title).toBe("加盟店の更新に失敗しました");
  });
});

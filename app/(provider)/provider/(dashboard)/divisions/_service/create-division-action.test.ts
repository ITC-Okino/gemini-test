import { getId } from "@/core/lib/utils/id";
import { db, providerDivisions } from "@/db";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq, getTableColumns } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createProviderDivisionAction } from "./create-division-action";
import type { CreateProviderDivisionModelType } from "./model";

describe("createProviderDivisionAction", async () => {
  // テスト用の自治体担当者
  const testUserWithProviderAdmin = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  const testUserWithProviderMember = await generateTestUserWithProvider({
    role: "MEMBER",
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("部門を正常に作成できること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const divisionData: CreateProviderDivisionModelType = {
      customId: `cus_${getId()}`,
      name: "テスト部門",
      signature: {
        content: "<p>テスト署名</p>",
      },
    };

    const result = await createProviderDivisionAction({ data: divisionData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }
    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data).toEqual({
        id: expect.any(String),
      });

      // データベースに正しく保存されているか確認
      const savedDivision = await db
        .select(getTableColumns(providerDivisions))
        .from(providerDivisions)
        .where(eq(providerDivisions.id, result.data.id))
        .get();

      expect(savedDivision).toMatchObject({
        customId: divisionData.customId,
        name: divisionData.name,
        signature: divisionData.signature?.content,
      });
    }
  });

  it("無効なデータで部門作成に失敗すること", async () => {
    await mockCheckCurrentUser(testUserWithProviderAdmin);

    const invalidDivisionData = {
      customId: "", // 空のcustomIdは無効
      name: "", // 空のnameは無効
    };

    const result = await createProviderDivisionAction({
      data: invalidDivisionData as CreateProviderDivisionModelType,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("部門の作成に失敗しました");
    }
  });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    await mockCheckCurrentUser(testUserWithProviderMember);

    const divisionData: CreateProviderDivisionModelType = {
      customId: `cus_${getId()}`,
      name: "テスト部門",
    };

    const result = await createProviderDivisionAction({ data: divisionData });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("部門の作成に失敗しました");
    }
  });
});

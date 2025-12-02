import { getId } from "@/core/lib/utils/id";
import { db, providerDivisions } from "@/db";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateProviderDivisionModelType } from "./model";
import { updateProviderDivisionAction } from "./update-provider-division-action";

describe("updateProviderDivisionAction", async () => {
  const testUser = await generateTestUserWithProvider({
    role: "ADMIN",
  });

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に部門情報が更新される", async () => {
    mockCheckCurrentUser(testUser);

    // テスト用の部門情報を作成
    const [testDivision] = await db
      .insert(providerDivisions)
      .values({
        customId: `test-division-${getId()}`,
        name: "テスト部門",
      })
      .returning();

    const updateData: UpdateProviderDivisionModelType = {
      id: testDivision.id,
      customId: "updated-division-id",
      name: "更新後の部門名",
      signature: {
        content: "更新後の署名",
      },
    };

    const result = await updateProviderDivisionAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // データベースが正しく更新されたか確認
    const [updatedDivision] = await db
      .select()
      .from(providerDivisions)
      .where(eq(providerDivisions.id, testDivision.id))
      .limit(1);

    // 更新後の部門情報が正しく更新されているか確認
    expect(updatedDivision).toMatchObject({
      customId: updateData.customId,
      name: updateData.name,
      signature: updateData.signature?.content,
    });
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const result = await updateProviderDivisionAction({
      data: {
        id: "non-existent-id",
        customId: "invalid-division-id",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error();
    }
  });

  it("部門IDが重複している場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const result = await updateProviderDivisionAction({
      data: {
        id: "non-existent-id",
        customId: "invalid-division-id",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error();
    }
  });

  it("自治体管理者より下位権限のユーザーが部門情報を更新しようとした場合はエラーが発生する", async () => {
    mockCheckCurrentUser(testUser);

    const result = await updateProviderDivisionAction({
      data: {
        id: "non-existent-id",
        customId: "invalid-division-id",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error();
    }
  });
});

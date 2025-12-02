import { getId } from "@/core/lib/utils/id";
import { contentsProcess, db } from "@/db";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateProcessModelType } from "./models";
import { updateProcessAction } from "./update-process-action";

describe("updateProcessAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に手続き情報が更新される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の手続き情報を作成
    const [testProcess] = await db
      .insert(contentsProcess)
      .values({
        title: `テスト手続き情報${getId()}`,
        iconUrl: "https://example.com/icon.jpg",
        displayTarget: DisplayTargetEnum.ALL,
        frequentlyUsed: false,
        displayOrder: 0,
      })
      .returning();

    const updateData: UpdateProcessModelType = {
      id: testProcess.id,
      title: "更新後のタイトル",
      iconUrl: "https://example.com/updated-icon.jpg",
      displayTarget: {
        displayTarget: DisplayTargetEnum.CONDITIONAL,
        memberAge: {
          memberAgeMin: 20,
          memberAgeMax: 30,
        },
      },
      frequentlyUsed: true,
      displayOrder: 1,
    };

    const result = await updateProcessAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data?.title).toBe(updateData.title);

    // データベースが正しく更新されたか確認
    const [updatedProcess] = await db
      .select()
      .from(contentsProcess)
      .where(eq(contentsProcess.id, testProcess.id))
      .limit(1);

    expect(updatedProcess).toBeDefined();
    expect(updatedProcess.title).toBe(updateData.title);
    expect(updatedProcess.iconUrl).toBe(updateData.iconUrl);
    expect(updatedProcess.displayTarget).toBe(
      updateData.displayTarget?.displayTarget,
    );
    expect(updatedProcess.memberAgeMin).toBe(
      updateData.displayTarget?.memberAge?.memberAgeMin,
    );
    expect(updatedProcess.memberAgeMax).toBe(
      updateData.displayTarget?.memberAge?.memberAgeMax,
    );
    expect(updatedProcess.frequentlyUsed).toBe(updateData.frequentlyUsed);
    expect(updatedProcess.displayOrder).toBe(updateData.displayOrder);
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await updateProcessAction({
      data: {
        id: "non-existent-id",
        title: "更新後のタイトル",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");
  });
});

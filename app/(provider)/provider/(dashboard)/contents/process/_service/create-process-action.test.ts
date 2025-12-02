import { getId } from "@/core/lib/utils/id";
import { contentsProcess, contentsProcessCategories, db } from "@/db";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createProcessAction } from "./create-process-action";
import type { CreateProcessModelType } from "./models";

describe("createProcessAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に手続き情報が作成される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const [category] = await db
      .insert(contentsProcessCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        displayOrder: 1,
      })
      .returning({ id: contentsProcessCategories.id });

    const testTitle = `テスト手続き情報${getId()}`;
    const testData: CreateProcessModelType = {
      title: testTitle,
      iconUrl: "https://example.com/icon.jpg",
      linkUrl: "https://example.com/link",
      displayTarget: {
        displayTarget: DisplayTargetEnum.ALL,
      },
      frequentlyUsed: false,
      categoryId: category.id,
      displayOrder: 1,
    };

    const result = await createProcessAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const [savedProcess] = await db
      .select()
      .from(contentsProcess)
      .where(eq(contentsProcess.id, result.data!.id))
      .limit(1);

    expect(savedProcess).toBeDefined();
    expect(savedProcess.title).toBe(testData.title);
    expect(savedProcess.iconUrl).toBe(testData.iconUrl);
    expect(savedProcess.displayTarget).toBe(
      testData.displayTarget.displayTarget,
    );
    expect(savedProcess.frequentlyUsed).toBe(testData.frequentlyUsed);
    expect(savedProcess.displayOrder).toBe(testData.displayOrder);
  });

  it("必須項目が不足している場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await createProcessAction({
      //@ts-ignore
      data: {
        title: "テスト手続き情報",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");
  });
});

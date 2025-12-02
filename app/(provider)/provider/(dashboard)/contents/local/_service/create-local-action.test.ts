import { getId } from "@/core/lib/utils/id";
import { contentsLocal, contentsLocalBody, db } from "@/db";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createLocalAction } from "./create-local-action";
import type { CreateLocalModelType } from "./models";

describe("createLocalAction", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
    vi.mock("next/cache", () => ({
      revalidateTag: vi.fn(),
      revalidatePath: vi.fn(),
    }));
  });

  it("正常に地域情報が作成される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const testTitle = `テスト地域情報${getId()}`;
    const testData: CreateLocalModelType = {
      title: testTitle,
      description: "テスト説明",
      slug: `test-${getId()}`,
      image: "https://example.com/image.jpg",
      body: {
        content: "テストコンテンツ",
      },
      displayTarget: {
        displayTarget: DisplayTargetEnum.ALL,
      },
    };

    const result = await createLocalAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const [savedLocal] = await db
      .select()
      .from(contentsLocal)
      .where(eq(contentsLocal.id, result.data!.id))
      .limit(1);

    expect(savedLocal).toBeDefined();
    expect(savedLocal.title).toBe(testData.title);
    expect(savedLocal.slug).toBe(testData.slug);
    expect(savedLocal.displayTarget).toBe(testData.displayTarget.displayTarget);

    // 本文が正しく保存されているか確認
    const [savedBody] = await db
      .select()
      .from(contentsLocalBody)
      .where(eq(contentsLocalBody.localId, result.data!.id))
      .limit(1);

    expect(savedBody).toBeDefined();
    expect(savedBody.content).toBe(testData.body?.content);
  });

  it("必須項目が不足している場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await createLocalAction({
      //@ts-ignore
      data: {
        title: "テスト地域情報",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");
  });
});

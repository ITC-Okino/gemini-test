import { getId } from "@/core/lib/utils/id";
import { contentsLocal, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { toggleLocalStatusAction } from "./toggle-local-status-action";

describe("toggleLocalStatusAction", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
    vi.mock("next/cache", () => ({
      revalidateTag: vi.fn(),
      revalidatePath: vi.fn(),
      unstable_cache: vi.fn(),
    }));
  });

  it("正常に地域情報のステータスが切り替えられる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の地域情報を作成
    const [testLocal] = await db
      .insert(contentsLocal)
      .values({
        title: `テスト地域情報${getId()}`,
        slug: `test-${getId()}`,
        displayTarget: "ALL",
        imageUrl: "https://example.com/image.jpg",
        status: ContentsStatusEnum.INACTIVE,
        description: "テスト説明",
      })
      .returning();

    const result = await toggleLocalStatusAction({
      data: {
        id: testLocal.id,
        status: ContentsStatusEnum.ACTIVE,
      },
    });
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data?.status).toBe(ContentsStatusEnum.ACTIVE);

    // データベースが正しく更新されたか確認
    const [updatedLocal] = await db
      .select()
      .from(contentsLocal)
      .where(eq(contentsLocal.id, testLocal.id))
      .limit(1);

    expect(updatedLocal).toBeDefined();
    expect(updatedLocal.status).toBe(ContentsStatusEnum.ACTIVE);
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await toggleLocalStatusAction({
      data: {
        id: "non-existent-id",
        status: ContentsStatusEnum.ACTIVE,
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause?.title).toBe("地域情報が見つかりません");
  });
});

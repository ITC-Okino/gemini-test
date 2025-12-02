import { getId } from "@/core/lib/utils/id";
import { contentsLocal, contentsLocalBody, db } from "@/db";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateLocalModelType } from "./models";
import { updateLocalAction } from "./update-local-action";

describe("updateLocalAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に地域情報が更新される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の地域情報を作成
    const [testLocal] = await db
      .insert(contentsLocal)
      .values({
        title: `テスト地域情報${getId()}`,
        description: "テスト説明",
        slug: `test-${getId()}`,
        imageUrl: "https://example.com/image.jpg",
        displayTarget: DisplayTargetEnum.ALL,
      })
      .returning();

    // テスト用の本文を作成
    await db.insert(contentsLocalBody).values({
      localId: testLocal.id,
      content: "古いコンテンツ",
    });

    const updateData: UpdateLocalModelType = {
      id: testLocal.id,
      title: "更新後のタイトル",
      description: "更新後の説明",
      body: {
        content: "更新後のコンテンツ",
      },
      displayTarget: {
        displayTarget: DisplayTargetEnum.CONDITIONAL,
        memberAge: {
          memberAgeMin: 20,
          memberAgeMax: 30,
        },
      },
    };

    const result = await updateLocalAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data?.title).toBe(updateData.title);

    // データベースが正しく更新されたか確認
    const [updatedLocal] = await db
      .select()
      .from(contentsLocal)
      .where(eq(contentsLocal.id, testLocal.id))
      .limit(1);

    expect(updatedLocal).toBeDefined();
    expect(updatedLocal.title).toBe(updateData.title);
    expect(updatedLocal.description).toBe(updateData.description);
    expect(updatedLocal.displayTarget).toBe(
      updateData.displayTarget?.displayTarget,
    );
    expect(updatedLocal.memberAgeMin).toBe(
      updateData.displayTarget?.memberAge?.memberAgeMin,
    );
    expect(updatedLocal.memberAgeMax).toBe(
      updateData.displayTarget?.memberAge?.memberAgeMax,
    );

    // 本文が正しく更新されたか確認
    const [updatedBody] = await db
      .select()
      .from(contentsLocalBody)
      .where(eq(contentsLocalBody.localId, testLocal.id))
      .limit(1);

    expect(updatedBody).toBeDefined();
    expect(updatedBody.content).toBe(updateData.body?.content);
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await updateLocalAction({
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

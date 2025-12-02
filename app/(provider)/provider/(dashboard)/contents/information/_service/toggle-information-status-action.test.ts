import { getId } from "@/core/lib/utils/id";
import { contentsInformation, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { toggleInformationStatusAction } from "./toggle-information-status-action";

describe("toggleInformationStatusAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にお知らせのステータスが切り替えられる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のお知らせを作成
    const [testInformation] = await db
      .insert(contentsInformation)
      .values({
        title: `テストお知らせ${getId()}`,
        slug: `test-${getId()}`,
        displayTarget: "ALL",
        status: ContentsStatusEnum.INACTIVE,
      })
      .returning();

    const result = await toggleInformationStatusAction({
      data: {
        id: testInformation.id,
        status: ContentsStatusEnum.ACTIVE,
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data?.status).toBe(ContentsStatusEnum.ACTIVE);

    // データベースが正しく更新されたか確認
    const [updatedInformation] = await db
      .select()
      .from(contentsInformation)
      .where(eq(contentsInformation.id, testInformation.id))
      .limit(1);

    expect(updatedInformation).toBeDefined();
    expect(updatedInformation.status).toBe(ContentsStatusEnum.ACTIVE);
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await toggleInformationStatusAction({
      data: {
        id: "non-existent-id",
        status: ContentsStatusEnum.ACTIVE,
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause?.title).toBe("お知らせが見つかりません");
  });
});

import { getId } from "@/core/lib/utils/id";
import { contentsProcess, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { toggleProcessStatusAction } from "./toggle-process-status-action";

describe("toggleProcessStatusAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に手続き情報のステータスが切り替えられる", async () => {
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
        displayTarget: "ALL",
        status: ContentsStatusEnum.INACTIVE,
        frequentlyUsed: false,
        displayOrder: 0,
      })
      .returning();

    const result = await toggleProcessStatusAction({
      data: {
        id: testProcess.id,
        status: ContentsStatusEnum.ACTIVE,
      },
    });
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data?.status).toBe(ContentsStatusEnum.ACTIVE);

    // データベースが正しく更新されたか確認
    const [updatedProcess] = await db
      .select()
      .from(contentsProcess)
      .where(eq(contentsProcess.id, testProcess.id))
      .limit(1);

    expect(updatedProcess).toBeDefined();
    expect(updatedProcess.status).toBe(ContentsStatusEnum.ACTIVE);
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await toggleProcessStatusAction({
      data: {
        id: "non-existent-id",
        status: ContentsStatusEnum.ACTIVE,
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause?.title).toBe("手続き情報が見つかりません");
  });
});

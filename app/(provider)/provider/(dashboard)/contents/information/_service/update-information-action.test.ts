import { getId } from "@/core/lib/utils/id";
import { contentsInformation, contentsInformationBody, db } from "@/db";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateInformationModelType } from "./models";
import { updateInformationAction } from "./update-information-action";

describe("updateInformationAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にお知らせが更新される", async () => {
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
        displayTarget: DisplayTargetEnum.ALL,
        priorityPeriod: 7,
      })
      .returning();

    // テスト用の本文を作成
    await db.insert(contentsInformationBody).values({
      informationId: testInformation.id,
      content: "古いコンテンツ",
    });

    const updateData: UpdateInformationModelType = {
      id: testInformation.id,
      title: "更新後のタイトル",
      slug: `updated-${getId()}`,
      body: {
        content: "新しいコンテンツ",
      },
      displayTarget: {
        displayTarget: DisplayTargetEnum.CONDITIONAL,
        priorityPeriod: 14,
        memberAge: {
          memberAgeMin: 20,
          memberAgeMax: 30,
        },
      },
    };

    const result = await updateInformationAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }

    // データベースが正しく更新されたか確認
    const [updatedInformation] = await db
      .select()
      .from(contentsInformation)
      .where(eq(contentsInformation.id, testInformation.id))
      .limit(1);

    expect(updatedInformation).toBeDefined();
    expect(updatedInformation.title).toBe(updateData.title);
    expect(updatedInformation.slug).toBe(updateData.slug);
    expect(updatedInformation.displayTarget).toBe(
      updateData.displayTarget?.displayTarget,
    );
    expect(updatedInformation.priorityPeriod).toBe(
      updateData.displayTarget?.priorityPeriod,
    );
    expect(updatedInformation.memberAgeMin).toBe(
      updateData.displayTarget?.memberAge?.memberAgeMin,
    );
    expect(updatedInformation.memberAgeMax).toBe(
      updateData.displayTarget?.memberAge?.memberAgeMax,
    );

    // 本文が正しく更新されたか確認
    const [updatedBody] = await db
      .select()
      .from(contentsInformationBody)
      .where(eq(contentsInformationBody.informationId, testInformation.id))
      .limit(1);

    expect(updatedBody).toBeDefined();
    expect(updatedBody.content).toBe(updateData.body?.content);
  });

  it("存在しないIDの場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await updateInformationAction({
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

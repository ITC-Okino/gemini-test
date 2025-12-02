import { getId } from "@/core/lib/utils/id";
import { contentsInformation, contentsInformationBody, db } from "@/db";
import { DisplayTargetEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createInformationAction } from "./create-information-action";
import type { CreateInformationModelType } from "./models";

describe("createInformationAction", { sequential: true }, () => {
  vi.mock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
  }));

  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にお知らせが作成される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const testTitle = `テストお知らせ${getId()}`;
    const testData: CreateInformationModelType = {
      title: testTitle,
      slug: `test-${getId()}`,
      body: {
        content: "テストコンテンツ",
      },
      displayTarget: {
        displayTarget: DisplayTargetEnum.ALL,
        priorityPeriod: 7,
      },
    };

    const result = await createInformationAction({
      data: testData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const [savedInformation] = await db
      .select()
      .from(contentsInformation)
      .where(eq(contentsInformation.id, result.data!.id))
      .limit(1);

    expect(savedInformation).toBeDefined();
    expect(savedInformation.title).toBe(testData.title);
    expect(savedInformation.slug).toBe(testData.slug);
    expect(savedInformation.displayTarget).toBe(
      testData.displayTarget.displayTarget,
    );
    expect(savedInformation.priorityPeriod).toBe(
      testData.displayTarget.priorityPeriod,
    );

    // 本文が正しく保存されているか確認
    const [savedBody] = await db
      .select()
      .from(contentsInformationBody)
      .where(eq(contentsInformationBody.informationId, result.data!.id))
      .limit(1);

    expect(savedBody).toBeDefined();
    expect(savedBody.content).toBe(testData.body.content);
  });

  it("必須項目が不足している場合はエラーが発生する", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const result = await createInformationAction({
      //@ts-ignore
      data: {
        title: "テストお知らせ",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.cause?.title).toBe("想定外のエラーが発生しました");
  });
});

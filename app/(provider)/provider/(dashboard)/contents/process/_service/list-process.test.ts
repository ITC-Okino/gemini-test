import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import {
  contentsProcess,
  contentsProcessCategories,
} from "@/db/schema/contents";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listProcess } from "./list-process";

describe("listProcess", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常に手続き一覧が取得される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用の手続きを作成
    const testTitle = `テスト手続き${getId()}`;
    const [testProcess] = await db
      .insert(contentsProcess)
      .values({
        title: testTitle,
        iconUrl: "https://example.com/image.jpg",
        displayTarget: "ALL",
        displayStartAt: new Date("2024-01-01T09:00:00"),
        status: ContentsStatusEnum.ACTIVE,
        displayOrder: 1,
        frequentlyUsed: true,
      })
      .returning();

    const result = await listProcess();

    expect(result.count).toBeGreaterThan(0);
    expect(
      result.process.some((process) => process.id === testProcess.id),
    ).toBe(true);
  });

  it("検索条件で正しくフィルタリングされる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const [testCategory] = await db
      .insert(contentsProcessCategories)
      .values({
        name: `テストカテゴリ${getId()}`,
        displayOrder: 0,
      })
      .returning({
        id: contentsProcessCategories.id,
      });

    // テスト用の手続きを作成
    const testTitle = `検索用手続き${getId()}`;
    await db
      .insert(contentsProcess)
      .values({
        title: testTitle,
        iconUrl: "https://example.com/image.jpg",
        displayTarget: "CONDITIONAL",
        status: ContentsStatusEnum.INACTIVE,
        categoryId: testCategory.id,
        displayOrder: 2,
        frequentlyUsed: false,
      })
      .returning();

    // タイトルで検索
    const searchResult = await listProcess({
      filter: {
        search: "検索用",
      },
    });

    expect(
      searchResult.process.some((process) => process.title === testTitle),
    ).toBe(true);

    // 表示範囲で検索
    const displayTargetResult = await listProcess({
      filter: {
        displayTarget: ["CONDITIONAL"],
      },
    });

    expect(
      displayTargetResult.process.some(
        (process) => process.title === testTitle,
      ),
    ).toBe(true);

    // ステータスで検索
    const statusResult = await listProcess({
      filter: {
        active: true,
      },
    });

    expect(
      statusResult.process.some((process) => process.title === testTitle),
    ).toBe(false);

    // カテゴリで検索
    const categoryResult = await listProcess({
      filter: {
        categoryIds: [testCategory.id],
      },
    });

    expect(
      categoryResult.process.some((process) => process.title === testTitle),
    ).toBe(true);
  });
});

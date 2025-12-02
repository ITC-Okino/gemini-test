import { getId } from "@/core/lib/utils/id";
import { db } from "@/db";
import { contentsInformation } from "@/db/schema/contents";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listInformation } from "./list-information";

describe("listInformation", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にお知らせ一覧が取得される", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のお知らせを作成
    const testTitle = `テストお知らせ${getId()}`;
    const [testInformation] = await db
      .insert(contentsInformation)
      .values({
        title: testTitle,
        slug: `test-${getId()}`,
        displayTarget: "ALL",
        displayStartAt: new Date("2024-01-01T09:00:00"),
        displayEndAt: new Date("2024-12-31T17:00:00"),
        status: ContentsStatusEnum.ACTIVE,
      })
      .returning();

    const result = await listInformation();

    expect(result.count).toBeGreaterThan(0);
    expect(result.information).toBeDefined();
    expect(result.information.length).toBeGreaterThan(0);

    const found = result.information.find(
      (info) => info.id === testInformation.id,
    );
    expect(found).toBeDefined();
    expect(found?.title).toBe(testTitle);
    expect(found?.displayTarget).toBe("ALL");
    expect(found?.status).toBe(ContentsStatusEnum.ACTIVE);
  });

  it("検索条件でフィルタリングされる", async () => {
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    // テスト用のお知らせを作成
    const testTitle = `検索用お知らせ${getId()}`;
    await db
      .insert(contentsInformation)
      .values({
        title: testTitle,
        slug: `test-${getId()}`,
        displayTarget: "CONDITIONAL",
        displayStartAt: new Date("2024-01-01T09:00:00"),
        displayEndAt: new Date("2024-12-31T17:00:00"),
        status: ContentsStatusEnum.INACTIVE,
      })
      .returning();

    // タイトルで検索
    const searchResult = await listInformation({
      filter: {
        search: "検索用",
      },
    });

    expect(
      searchResult.information.some((info) => info.title === testTitle),
    ).toBe(true);

    // 表示範囲で検索
    const displayTargetResult = await listInformation({
      filter: {
        displayTarget: ["CONDITIONAL"],
      },
    });

    expect(
      displayTargetResult.information.some((info) => info.title === testTitle),
    ).toBe(true);

    // ステータスで検索
    const statusResult = await listInformation({
      filter: {
        active: true,
      },
    });

    expect(
      statusResult.information.some((info) => info.title === testTitle),
    ).toBe(false);
  });
});

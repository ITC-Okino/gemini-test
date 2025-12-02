import { DateTime } from "@/core/lib/date/date";
import { getId } from "@/core/lib/utils/id";
import { contentsInformation, db } from "@/db";
import { ContentsStatusEnum } from "@/db/schema/contents.enum";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { updateDisplayPeriod } from "./update-display-period";

describe("updateDisplayPeriod", { sequential: true }, () => {
  it("公開時に表示期間が正しく設定される", async () => {
    // テスト用のお知らせを作成
    const [testInformation] = await db
      .insert(contentsInformation)
      .values({
        title: `テストお知らせ${getId()}`,
        slug: `test-${getId()}`,
        displayTarget: "ALL",
        priorityPeriod: 7,
      })
      .returning();

    const now = DateTime.now().toJSDate();
    await updateDisplayPeriod({
      id: testInformation.id,
      status: ContentsStatusEnum.ACTIVE,
      priorityPeriod: 7,
    });

    // データベースが正しく更新されたか確認
    const [updatedInformation] = await db
      .select()
      .from(contentsInformation)
      .where(eq(contentsInformation.id, testInformation.id))
      .limit(1);

    expect(updatedInformation).toBeDefined();
    expect(updatedInformation.displayStartAt).toBeDefined();
    expect(updatedInformation.displayEndAt).toBeNull();
    expect(updatedInformation.priorityStartAt).toBeDefined();
    expect(updatedInformation.priorityEndAt).toBeDefined();

    // 優先表示期間が7日後に設定されているか確認
    if (updatedInformation.priorityEndAt) {
      const endDate = DateTime.fromJSDate(updatedInformation.priorityEndAt);
      const startDate = DateTime.fromJSDate(now);
      const diffDays = endDate.diff(startDate, "days").days;
      expect(Math.round(diffDays)).toBe(7);
    }
  });

  it("非公開時に表示期間が正しく設定される", async () => {
    // テスト用のお知らせを作成
    const [testInformation] = await db
      .insert(contentsInformation)
      .values({
        title: `テストお知らせ${getId()}`,
        slug: `test-${getId()}`,
        displayTarget: "ALL",
        priorityPeriod: 7,
        displayStartAt: new Date(),
        priorityStartAt: new Date(),
        priorityEndAt: new Date(),
      })
      .returning();

    await updateDisplayPeriod({
      id: testInformation.id,
      status: ContentsStatusEnum.INACTIVE,
    });

    // データベースが正しく更新されたか確認
    const [updatedInformation] = await db
      .select()
      .from(contentsInformation)
      .where(eq(contentsInformation.id, testInformation.id))
      .limit(1);

    expect(updatedInformation).toBeDefined();
    expect(updatedInformation.displayEndAt).toBeDefined();
    expect(updatedInformation.priorityStartAt).toBeNull();
    expect(updatedInformation.priorityEndAt).toBeNull();
  });

  it("優先表示期間が0の場合は優先表示期間が設定されない", async () => {
    // テスト用のお知らせを作成
    const [testInformation] = await db
      .insert(contentsInformation)
      .values({
        title: `テストお知らせ${getId()}`,
        slug: `test-${getId()}`,
        displayTarget: "ALL",
        priorityPeriod: 0,
      })
      .returning();

    await updateDisplayPeriod({
      id: testInformation.id,
      status: ContentsStatusEnum.ACTIVE,
      priorityPeriod: 0,
    });

    // データベースが正しく更新されたか確認
    const [updatedInformation] = await db
      .select()
      .from(contentsInformation)
      .where(eq(contentsInformation.id, testInformation.id))
      .limit(1);

    expect(updatedInformation).toBeDefined();
    expect(updatedInformation.displayStartAt).toBeDefined();
    expect(updatedInformation.displayEndAt).toBeNull();
    expect(updatedInformation.priorityStartAt).toBeNull();
    expect(updatedInformation.priorityEndAt).toBeNull();
  });
});

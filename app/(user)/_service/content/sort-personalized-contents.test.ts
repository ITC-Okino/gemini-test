import { DateTime } from "@/core/lib/date";
import { expect } from "vitest";
import { describe, it } from "vitest";
import { sortPersonalizedContents } from "./sort-personalized-contents";

describe("sortPersonalizedContents", () => {
  it("正しくソートされること", () => {
    const now = DateTime.now();
    const contents = [
      {
        displayOrder: null,
        priorityStartAt: null,
        priorityEndAt: null,
        conditionScore: null,
        displayStartAt: now.minus({ days: 2 }).toISO(),
      },

      // 1 と比べて displayStartAt が新しい場合（１ より先に表示される）
      {
        displayOrder: null,
        priorityStartAt: null,
        priorityEndAt: null,
        conditionScore: null,
        displayStartAt: now.minus({ days: 1 }).toISO(),
      },

      // 1,2 と比べて displayStartAt が存在しない場合（１,2 より後に表示される）
      {
        displayOrder: null,
        priorityStartAt: null,
        priorityEndAt: null,
        conditionScore: null,
        displayStartAt: null, // 表示開始日はチェックされないはずなので null とする
      },

      // 上記コンテンツと比べて conditionScore が高い場合（上記コンテンツより前に表示される）
      {
        displayOrder: null,
        priorityStartAt: null,
        priorityEndAt: null,
        conditionScore: 1,
        displayStartAt: null,
      },

      // 4 と比べて conditionScore が高い場合（４より前に表示される）
      {
        displayOrder: null,
        priorityStartAt: null,
        priorityEndAt: null,
        conditionScore: 2,
        displayStartAt: null,
      },

      // 5 と比べて conditionScore が指定されていないが priority が有効期間内である場合（５より前に表示される）
      {
        displayOrder: null,
        priorityStartAt: now.minus({ days: 1 }).toISO(),
        priorityEndAt: now.plus({ days: 1 }).toISO(),
        conditionScore: null, // conditionScore はチェックされないはずなので null とする
        displayStartAt: null,
      },

      // 6 と比べて priority が有効期間外である場合（6 よりは後に表示されるが conditionScore が高いため 5 よりは前に表示される）
      {
        displayOrder: null,
        priorityStartAt: now.minus({ days: 2 }).toISO(),
        priorityEndAt: now.minus({ days: 1 }).toISO(), // 優先期間外
        conditionScore: 10,
        displayStartAt: null,
      },

      // 7 と比べて displayOrder が設定されている場合（7 より後に表示される）
      {
        displayOrder: 1,
        priorityStartAt: null,
        priorityEndAt: null,
        conditionScore: null,
        displayStartAt: null,
      },

      // 8 と比べて displayOrder が低く設定されている場合（8 より前に表示される）
      {
        displayOrder: 0,
        priorityStartAt: null,
        priorityEndAt: null,
        conditionScore: null,
        displayStartAt: null,
      },
    ];

    const sortedContents = sortPersonalizedContents([...contents]);

    expect(sortedContents).toEqual([
      contents[8],
      contents[7],
      contents[5],
      contents[6],
      contents[4],
      contents[3],
      contents[1],
      contents[0],
      contents[2],
    ]);
  });
});

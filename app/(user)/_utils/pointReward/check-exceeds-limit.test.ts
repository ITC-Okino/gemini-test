import { describe, expect, it } from "vitest";
import { checkExceedsLimit } from "./check-exceeds-limit";

describe("checkExceedsLimit", () => {
  it("上限数がnullの場合、falseを返すこと", () => {
    const result = checkExceedsLimit(5, 3, null);
    expect(result).toBe(false);
  });

  it("現在の交換数と交換数の合計が上限数を超えない場合、falseを返すこと", () => {
    const result = checkExceedsLimit(5, 3, 10);
    expect(result).toBe(false);
  });

  it("現在の交換数と交換数の合計が上限数と同じ場合、falseを返すこと", () => {
    const result = checkExceedsLimit(7, 3, 10);
    expect(result).toBe(false);
  });

  it("現在の交換数と交換数の合計が上限数を超える場合、trueを返すこと", () => {
    const result = checkExceedsLimit(8, 3, 10);
    expect(result).toBe(true);
  });

  it("上限数が0の場合、trueを返すこと", () => {
    const result = checkExceedsLimit(5, 3, 0);
    expect(result).toBe(true);
  });
});

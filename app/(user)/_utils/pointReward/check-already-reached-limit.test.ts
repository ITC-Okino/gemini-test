import { describe, expect, it } from "vitest";
import { checkAlreadyReachedLimit } from "./check-already-reached-limit";

describe("checkAlreadyReachedLimit", () => {
  it("上限数がnullの場合、falseを返すこと", () => {
    const result = checkAlreadyReachedLimit(5, null);
    expect(result).toBe(false);
  });

  it("現在の交換数が上限数を下回る場合、falseを返すこと", () => {
    const result = checkAlreadyReachedLimit(5, 10);
    expect(result).toBe(false);
  });

  it("現在の交換数が上限数と同じ場合、trueを返すこと", () => {
    const result = checkAlreadyReachedLimit(10, 10);
    expect(result).toBe(true);
  });

  it("現在の交換数が上限数を超える場合、trueを返すこと", () => {
    const result = checkAlreadyReachedLimit(15, 10);
    expect(result).toBe(true);
  });

  it("上限数が0の場合、現在の交換数が0以上であればtrueを返すこと", () => {
    const result = checkAlreadyReachedLimit(0, 0);
    expect(result).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { canPayPointReward } from "./can-pay-point-reward";

describe("canPayPointReward", () => {
  it("ポイント残高が必要ポイントを上回る場合、trueを返すこと", () => {
    const result = canPayPointReward({
      pointBalance: 1000,
      requiredPoint: 500,
      count: 1,
    });

    expect(result).toBe(true);
  });

  it("ポイント残高が必要ポイントと同じ場合、trueを返すこと", () => {
    const result = canPayPointReward({
      pointBalance: 500,
      requiredPoint: 500,
      count: 1,
    });

    expect(result).toBe(true);
  });

  it("ポイント残高が必要ポイントを下回る場合、falseを返すこと", () => {
    const result = canPayPointReward({
      pointBalance: 400,
      requiredPoint: 500,
      count: 1,
    });

    expect(result).toBe(false);
  });

  it("countが未指定の場合、1として扱われること", () => {
    const result = canPayPointReward({
      pointBalance: 500,
      requiredPoint: 500,
      count: undefined,
    });

    expect(result).toBe(true);
  });

  it("countが複数の場合、必要ポイントが正しく計算されること", () => {
    const result = canPayPointReward({
      pointBalance: 1500,
      requiredPoint: 500,
      count: 3,
    });

    expect(result).toBe(true);
  });

  it("countが複数で残高が不足する場合、falseを返すこと", () => {
    const result = canPayPointReward({
      pointBalance: 1400,
      requiredPoint: 500,
      count: 3,
    });

    expect(result).toBe(false);
  });
});

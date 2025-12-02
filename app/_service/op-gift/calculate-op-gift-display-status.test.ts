import { describe, expect, test } from "vitest";
import { calculateOPGiftDisplayStatus } from "./calculate-op-gift-display-status";

describe("calculateOPGiftDisplayStatus", () => {
  const pastDate = new Date("2023-01-01T00:00:00Z");
  const futureDate = new Date("2030-12-31T23:59:59Z");

  test("applicationStatus=PENDING の場合はPENDING（最優先）", () => {
    const result = calculateOPGiftDisplayStatus(
      "PENDING",
      "ACTIVE",
      futureDate,
      100,
    );
    expect(result).toBe("PENDING");
  });

  test("applicationStatus=REJECTED の場合はREJECTED（最優先）", () => {
    const result = calculateOPGiftDisplayStatus(
      "REJECTED",
      "ACTIVE",
      futureDate,
      100,
    );
    expect(result).toBe("REJECTED");
  });

  test("applicationStatus=APPROVED の場合は通常ロジックを実行", () => {
    const result = calculateOPGiftDisplayStatus(
      "APPROVED",
      "ACTIVE",
      futureDate,
      100,
    );
    expect(result).toBe("ACTIVE");
  });

  test("applicationStatus=null の場合は通常ロジックを実行", () => {
    const result = calculateOPGiftDisplayStatus(
      null,
      "ACTIVE",
      futureDate,
      100,
    );
    expect(result).toBe("ACTIVE");
  });

  test("交換終了日を過ぎている場合はEXPIRED", () => {
    const result = calculateOPGiftDisplayStatus(null, "ACTIVE", pastDate, 100);
    expect(result).toBe("EXPIRED");
  });

  test("交換終了日を過ぎている場合はEXPIRED（status=INACTIVEでも）", () => {
    const result = calculateOPGiftDisplayStatus(
      null,
      "INACTIVE",
      pastDate,
      100,
    );
    expect(result).toBe("EXPIRED");
  });

  test("交換終了日を過ぎている場合はEXPIRED（コード残数0でも）", () => {
    const result = calculateOPGiftDisplayStatus(null, "ACTIVE", pastDate, 0);
    expect(result).toBe("EXPIRED");
  });

  test("コード残数が0の場合はINACTIVE（交換終了日前）", () => {
    const result = calculateOPGiftDisplayStatus(null, "ACTIVE", futureDate, 0);
    expect(result).toBe("INACTIVE");
  });

  test("status=INACTIVE の場合はINACTIVE（交換終了日前、コード残数あり）", () => {
    const result = calculateOPGiftDisplayStatus(
      null,
      "INACTIVE",
      futureDate,
      100,
    );
    expect(result).toBe("INACTIVE");
  });

  test("status=ACTIVE かつ コード残数あり かつ 交換終了日前 の場合はACTIVE", () => {
    const result = calculateOPGiftDisplayStatus(
      null,
      "ACTIVE",
      futureDate,
      100,
    );
    expect(result).toBe("ACTIVE");
  });

  test("applicationStatus=PENDING の場合、期限切れでもPENDING", () => {
    const result = calculateOPGiftDisplayStatus(
      "PENDING",
      "ACTIVE",
      pastDate,
      100,
    );
    expect(result).toBe("PENDING");
  });

  test("applicationStatus=REJECTED の場合、コード残数0でもREJECTED", () => {
    const result = calculateOPGiftDisplayStatus(
      "REJECTED",
      "ACTIVE",
      futureDate,
      0,
    );
    expect(result).toBe("REJECTED");
  });
});

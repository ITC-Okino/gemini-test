import { DateTime } from "@/core/lib/date";
import { describe, expect, it } from "vitest";
import {
  type SettlementPeriodicDateConfig,
  getSettlementPeriodicDateTime,
  isSettlementPeriodicEnd,
} from "./periodic-date";

describe("periodic-date", () => {
  describe("getSettlementPeriodicDateTime", () => {
    it("configs が存在する場合、指定された日付が含まれる期間を返すこと", () => {
      const date = DateTime.fromObject({
        year: 2024,
        month: 3,
        day: 15,
      });

      const configs: SettlementPeriodicDateConfig[] = [
        {
          from: "2024-03-01",
          to: "2024-03-15",
          next: {
            remittance: "2024-04-05",
            withdrawal: "2024-04-10",
          },
        },
        {
          from: "2024-03-16",
          to: "2024-03-31",
          next: {
            remittance: "2024-04-05",
            withdrawal: "2024-04-10",
          },
        },
      ];

      const result = getSettlementPeriodicDateTime({
        date,
        configs,
      });

      expect(result.from.toObject()).toEqual({
        year: 2024,
        month: 3,
        day: 1,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
      });

      expect(result.to.toObject()).toEqual({
        year: 2024,
        month: 3,
        day: 15,
        hour: 23,
        minute: 59,
        second: 59,
        millisecond: 999,
      });

      expect(result.next.remittance.toObject()).toEqual({
        year: 2024,
        month: 4,
        day: 5,
        hour: 23,
        minute: 59,
        second: 59,
        millisecond: 999,
      });

      expect(result.next.withdrawal.toObject()).toEqual({
        year: 2024,
        month: 4,
        day: 10,
        hour: 23,
        minute: 59,
        second: 59,
        millisecond: 999,
      });
    });

    it("configs が存在しない場合、期間を1ヶ月として返却すること", () => {
      const date = DateTime.fromObject({
        year: 2024,
        month: 3,
        day: 15,
      });

      const result = getSettlementPeriodicDateTime({
        date,
      });

      expect(result.from.toObject()).toEqual({
        year: 2024,
        month: 3,
        day: 1,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
      });

      expect(result.to.toObject()).toEqual({
        year: 2024,
        month: 3,
        day: 31,
        hour: 23,
        minute: 59,
        second: 59,
        millisecond: 999,
      });

      expect(result.next.remittance.toObject()).toEqual({
        year: 2024,
        month: 4,
        day: 30,
        hour: 23,
        minute: 59,
        second: 59,
        millisecond: 999,
      });

      expect(result.next.withdrawal.toObject()).toEqual({
        year: 2024,
        month: 4,
        day: 30,
        hour: 23,
        minute: 59,
        second: 59,
        millisecond: 999,
      });
    });

    it("見つかった config に next がない場合、期間を1ヶ月として返却すること", () => {
      const date = DateTime.fromObject({
        year: 2024,
        month: 3,
        day: 15,
      });

      const configs: SettlementPeriodicDateConfig[] = [
        {
          from: "2024-03-01",
          to: "2024-03-31",
        },
      ];

      const result = getSettlementPeriodicDateTime({
        date,
        configs,
      });

      expect(result.from.toObject()).toEqual({
        year: 2024,
        month: 3,
        day: 1,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
      });

      expect(result.to.toObject()).toEqual({
        year: 2024,
        month: 3,
        day: 31,
        hour: 23,
        minute: 59,
        second: 59,
        millisecond: 999,
      });

      expect(result.next.remittance.toObject()).toEqual({
        year: 2024,
        month: 4,
        day: 30,
        hour: 23,
        minute: 59,
        second: 59,
        millisecond: 999,
      });

      expect(result.next.withdrawal.toObject()).toEqual({
        year: 2024,
        month: 4,
        day: 30,
        hour: 23,
        minute: 59,
        second: 59,
        millisecond: 999,
      });
    });
  });

  describe("isSettlementPeriodicEnd", () => {
    it("指定された日付が精算期間の終了日の場合、true を返すこと", () => {
      const date = DateTime.fromObject({
        year: 2024,
        month: 3,
        day: 31,
      });

      const configs: SettlementPeriodicDateConfig[] = [
        {
          from: "2024-03-01",
          to: "2024-03-31",
        },
      ];

      const dateTime = getSettlementPeriodicDateTime({
        date,
        configs,
      });

      const result = isSettlementPeriodicEnd({
        date,
        dateTime,
      });

      expect(result).toBe(true);
    });

    it("指定された日付が精算期間の終了日でない場合、false を返すこと", () => {
      const date = DateTime.fromObject({
        year: 2024,
        month: 3,
        day: 15,
      });

      const configs: SettlementPeriodicDateConfig[] = [
        {
          from: "2024-03-01",
          to: "2024-03-31",
        },
      ];

      const dateTime = getSettlementPeriodicDateTime({
        date,
        configs,
      });

      const result = isSettlementPeriodicEnd({
        date,
        dateTime,
      });

      expect(result).toBe(false);
    });

    it("config が存在しない場合は１ヶ月の期間として扱い、指定された日付が精算期間の終了日の場合、true を返すこと", () => {
      const date = DateTime.fromObject({
        year: 2024,
        month: 3,
        day: 31,
      });

      const dateTime = getSettlementPeriodicDateTime({
        date,
      });

      const result = isSettlementPeriodicEnd({
        date,
        dateTime,
      });

      expect(result).toBe(true);
    });

    it("config が存在しない場合は１ヶ月の期間として扱い、指定された日付が精算期間の終了日の場合、false を返すこと", () => {
      const dateTime = getSettlementPeriodicDateTime({
        date: DateTime.fromObject({
          year: 2024,
          month: 3,
          day: 31,
        }),
      });

      const result = isSettlementPeriodicEnd({
        dateTime,
        date: DateTime.fromObject({
          year: 2024,
          month: 3,
          day: 30,
        }),
      });

      expect(result).toBe(false);
    });
  });
});

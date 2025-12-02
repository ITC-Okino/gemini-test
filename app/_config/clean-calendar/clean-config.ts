import type { CleanCalendarType } from "./types";

// ごみ収集カレンダー設定
export const CLEAN_CALENDARS: Record<string, CleanCalendarType> = {
  izumiHoncho12: {
    area: "和泉本町",
    district: "1・2丁目",
    description:
      "収集日当日朝8時までに出してください。\n祝日も収集を行います。",
    excludeDates: ["20241231", "20250101", "20250102", "20250103"],
    cleanSchedule: {
      burnable: {
        collectionPattern: {
          weekday: [1, 4], // 月曜と木曜
        },
        description: "月曜・木曜日",
      },
      nonBurnable: {
        collectionPattern: {
          weekday: [2], // 火曜日
          nthDays: [2, 4], // 第2・4週
        },
        description: "第2・4火曜日",
      },
      plastic: {
        collectionPattern: {
          weekday: [5], // 金曜日
        },
        description: "金曜日",
      },
      flammableAndBottle: {
        collectionPattern: {
          weekday: [5], // 金曜日
          nthDays: [2, 4], // 第2・4週
        },
        description: "第2・4金曜日",
      },
      can: {
        collectionPattern: {
          weekday: [5], // 金曜日
          nthDays: [1, 3], // 第1・3週
        },
        description: "第1・3金曜日",
      },
      paperAndCloth: {
        collectionPattern: {
          weekday: [3], // 水曜日
        },
        description: "水曜日",
      },
      petAndMetal: {
        collectionPattern: {
          weekday: [4], // 木曜日
          nthDays: [1, 3], // 第1・3週
        },
        description: "第1・3木曜日",
      },
    },
  },
  izumiHoncho3: {
    area: "和泉本町",
    district: "3丁目",
    description:
      "収集日当日朝8時までに出してください。\n祝日も収集を行います。",
    excludeDates: ["20241231", "20250101", "20250102", "20250103"],
    cleanSchedule: {
      burnable: {
        collectionPattern: {
          weekday: [1, 4], // 月曜と木曜
        },
        description: "月曜・木曜日",
      },
      nonBurnable: {
        collectionPattern: {
          weekday: [2], // 火曜日
          nthDays: [1, 3], // 第1・3週
        },
        description: "第1・3火曜日",
      },
      plastic: {
        collectionPattern: {
          weekday: [5], // 金曜日
        },
        description: "金曜日",
      },
      flammableAndBottle: {
        collectionPattern: {
          weekday: [5], // 金曜日
          nthDays: [2, 4], // 第2・4週
        },
        description: "第2・4金曜日",
      },
      can: {
        collectionPattern: {
          weekday: [5], // 金曜日
          nthDays: [1, 3], // 第1・3週
        },
        description: "第1・3金曜日",
      },
      paperAndCloth: {
        collectionPattern: {
          weekday: [3], // 水曜日
        },
        description: "水曜日",
      },
      petAndMetal: {
        collectionPattern: {
          weekday: [4], // 木曜日
          nthDays: [1, 3], // 第1・3週
        },
        description: "第1・3木曜日",
      },
    },
  },
  izumiHoncho4: {
    area: "和泉本町",
    district: "4丁目",
    description:
      "収集日当日朝8時までに出してください。\n祝日も収集を行います。",
    excludeDates: ["20240101", "20240102", "20240103"],
    cleanSchedule: {},
  },
  higashiIzumi: {
    area: "東和泉",
    district: "全域",
    description:
      "収集日当日朝8時までに出してください。\n祝日も収集を行います。",
    excludeDates: ["20240101", "20240102", "20240103"],
    cleanSchedule: {},
  },
};

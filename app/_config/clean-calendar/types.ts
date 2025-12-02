type CollectionPattern = {
  weekday: number[]; // 複数の曜日を配列で指定
  nthDays?: number[]; // その月の何回目の曜日か（指定がない場合は毎週）
};

export type CleanType = {
  name: string;
  shortName: string;
  backgroundColor: string;
  textColor: string;
};

export type CleanScheduleType = {
  collectionPattern: CollectionPattern;
  description?: string;
};

export type CleanCalendarType = {
  area: string;
  district: string;
  description: string;
  excludeDates: string[];
  cleanSchedule: Partial<Record<CleanTypeKey, CleanScheduleType>>;
};

export const CLEAN_TYPES = {
  burnable: {
    name: "可燃ごみ",
    shortName: "可燃",
    backgroundColor: "#DEF7EC", // green-100相当
    textColor: "#03543F", // green-800相当
  },
  nonBurnable: {
    name: "不燃・有害ごみ",
    shortName: "不燃/有害",
    backgroundColor: "#FEF9C3", // yellow -100相当
    textColor: "#854D0E", // yellow-800相当
  },
  plastic: {
    name: "プラスチック類ごみ",
    shortName: "プラ",
    backgroundColor: "#DBEAFE", // blue-100相当
    textColor: "#1E40AF", // blue-800相当
  },
  flammableAndBottle: {
    name: "発火物・ビン",
    shortName: "発火・ビン",
    backgroundColor: "#FEE2E2", // yellow-100相当
    textColor: "#991B1B", // yellow-800相当
  },
  can: {
    name: "缶",
    shortName: "缶",
    backgroundColor: "#ECECEC", // orange-100相当
    textColor: "#424242", // orange-800相当
  },
  paperAndCloth: {
    name: "古紙・古布",
    shortName: "紙・布",
    backgroundColor: "#FCE7F3", // pink-100相当
    textColor: "#9D174D", // pink-800相当
  },
  petAndMetal: {
    name: "ペットボトル・金属",
    shortName: "ペット・金属",
    backgroundColor: "#F3E8FF", // purple-100相当
    textColor: "#6B21A8", // purple-800相当
  },
} satisfies Record<string, CleanType>;

export type CleanTypeKey = keyof typeof CLEAN_TYPES;

export type DailyCleanCollection = {
  date: Date;
  collections: {
    id: CleanTypeKey;
    name: string;
    shortName: string;
    backgroundColor: string;
    textColor: string;
  }[];
};

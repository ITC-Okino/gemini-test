import { persistentAtom } from "@nanostores/persistent";

export const districtIdStore = persistentAtom<string | undefined>(
  "clean-calendar-districtId", // ストレージキー
  undefined, // 初期値
);

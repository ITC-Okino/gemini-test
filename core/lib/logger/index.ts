import "@/core/lib/server-only";

import { maskSensitiveData } from "./mask-sensitive-data";

// 汎用ロガー
// sensitiveな情報をマスクしてログ出力する。
// ログ出力でエラーが派生した場合は上位に伝播させない。
export const logger = {
  debug: (
    message: string,
    args?: {
      [key: string]: unknown;
    },
  ) => {
    try {
      console.debug(`[DEBUG] ${message}`, maskSensitiveData(args));
      // isDevelopment
      //   ? console.debug(message, args)
      //   : log.debug(message, maskSensitiveData(args));
    } catch (e) {
      console.error(e);
    }
  },
  warn: (
    message: string,
    args?: {
      [key: string]: unknown;
    },
  ) => {
    try {
      console.warn(`[WARN] ${message}`, maskSensitiveData(args));
      // isDevelopment
      //   ? console.warn(message, args)
      //   : log.warn(message, maskSensitiveData(args));
    } catch (e) {
      console.error(e);
    }
  },
  info: (
    message: string,
    args?: {
      [key: string]: unknown;
    },
  ) => {
    try {
      console.info(`[INFO] ${message}`, maskSensitiveData(args));
      // isDevelopment
      //   ? console.info(message, args)
      //   : log.info(message, maskSensitiveData(args));
    } catch (e) {
      console.error(e);
    }
  },
  error: (
    message: string,
    args: {
      [key: string]: unknown;
    },
    error?: Error,
  ) => {
    try {
      console.error(`[ERROR] ${message}`, maskSensitiveData(args), error);
      // isDevelopment
      //   ? console.error(message, args)
      //   : log.error(message, maskSensitiveData(args));
    } catch (e) {
      console.error(e);
    }
  },
};

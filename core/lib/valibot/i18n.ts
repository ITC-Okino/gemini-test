import { setGlobalConfig } from "valibot";

// 言語を日本語に設定する
setGlobalConfig({ lang: "ja" });

// 共通のエラーメッセージを読み込む
import "@valibot/i18n/ja/schema";

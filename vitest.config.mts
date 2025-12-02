/// <reference types="vitest" />
import path from "node:path";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "node",
    // specは対象外
    include: ["./{app,db,core,emails}/**/*.test.{ts,mts,cts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    testTimeout: 30000,
    hookTimeout: 30000,
    env: {
      // テスト用の環境変数
      APP_SLUG: "mirai",
      APP_ENV: "development",
      LOG_LEVEL: "fatal",
      ADMIN_ROLE_EMAILS: "admin@example.com",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      // LibSQL
      TURSO_CONNECTION_URL: "http://localhost:8082",
      TURSO_AUTH_TOKEN: "dummy",
      // kv
      KV_REST_API_URL: "http://localhost:8079",
      KV_REST_API_TOKEN: "example_token",
      // 決済
      PAYMENT_TRANSFER_FEE: "260",
      // Valuecard の情報
      PAYMENT_API_ENDPOINT: "https://mriai-super-service.example.com",
      PAYMENT_API_ACCESS_KEY: "dummy-access-key",
      PAYMENT_API_PROVIDER_TERMINAL_ID: "1234567890123",
      VALUECARD_ACCESS_KEY: "dummy-access-key",
      VALUEGATEWAY_AUTH_KEY: "dummy-auth-key",
      VALUEGATEWAY_AUTH_TOKEN: "dummy-auth-token",
      VALUEGATEWAY_TOKEN_AUTH_ID: "dummy-auth-id",
      VALUEGATEWAY_TOKEN_AUTH_KEY: "dummy-auth-key",
      // 天気
      OPENWEATHERMAP_API_KEY: "dummy-api-key",
      // Resend
      RESEND_MAIL_SEND_FROM: "みらい <info@mail.example.com>",
      RESEND_API_KEY: "dummy-api-key",
      // ポイントイベント
      POINT_EVENT_LOCATION_RADIUS_KM: "0.05",
      // 小田急ONE認証（OPギフトテスト用）
      ODAKYU_ONE_AUTH_ID: "dummy-auth-id",
      ODAKYU_ONE_AUTH_SECRET: "dummy-auth-secret",
      ODAKYU_ONE_AUTH_ISSUER: "https://dummy.issuer.example.com",
      ODAKYU_ONE_OP_GIFT_REGISTRATION_URL:
        "https://stg.one-odakyu.com/register-op-gift",
    },
  },
  define: {
    "process.env": process.env,
  },
  resolve: {
    alias: {
      "next/image": path.resolve(
        __dirname,
        "./tests/mocks/mock-unoptimized-image.tsx",
      ),
      "next/link": path.resolve(
        __dirname,
        "./tests/mocks/mock-unoptimized-link.tsx",
      ),
      "next/navigation": path.resolve(
        __dirname,
        "./tests/mocks/mock-next-router.tsx",
      ),
    },
  },
});

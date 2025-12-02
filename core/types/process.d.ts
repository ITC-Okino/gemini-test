declare namespace NodeJS {
  export interface ProcessEnv {
    APP_ENV: "production" | "preview" | "development";
    LOG_LEVEL: string;
    // trueの場合、rate limitを有効にする
    ENABLE_RATE_LIMITING: string;
    // アプリケーションのURL
    NEXT_PUBLIC_APP_URL: string;
    // 認証
    AUTH_URL: string;
    AUTH_SECRET: string;
    AUTH_OIDC_ISSUER: string;
    // 管理者・監視用ユーザーのメールアドレス
    ADMIN_ROLE_EMAILS: string;
    MONITORING_EMAILS: string;
    // DB 接続用
    TURSO_CONNECTION_URL: string;
    TURSO_AUTH_TOKEN: string;
    // パスワードを暗号化、複合化するためのキー
    ENCRYPTION_KEY: string;
    // 郵便番号検索API
    POSTCODEJP_API_KEY: string;
    // Resend
    RESEND_API_KEY: string;
    RESEND_MAIL_SEND_FROM: string;
    // Partykit
    NEXT_PUBLIC_PARTYKIT_HOST: string;
    // 決済関連
    PAYMENT_API_ENDPOINT: string;
    PAYMENT_API_ACCESS_KEY: string;
    PAYMENT_API_PROVIDER_TERMINAL_ID: string;
    VALUECARD_ACCESS_KEY: string;
    VALUEGATEWAY_AUTH_KEY: string;
    VALUEGATEWAY_AUTH_TOKEN: string;
    VALUEGATEWAY_TOKEN_AUTH_ID: string;
    VALUEGATEWAY_TOKEN_AUTH_KEY: string;
    // qstash
    QSTASH_TOKEN: string;
    QSTASH_CURRENT_SIGNING_KEY: string;
    QSTASH_NEXT_SIGNING_KEY: string;
    // 小田急オーネ認証
    ODAKYU_ONE_AUTH_ISSUER?: string;
    ODAKYU_ONE_AUTH_ID?: string;
    ODAKYU_ONE_AUTH_SECRET?: string;
    // JWT
    ACCESS_TOKEN_SECRET: string;
  }
}

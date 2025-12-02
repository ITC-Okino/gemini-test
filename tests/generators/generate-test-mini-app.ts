import { getId } from "@/core/lib/utils/id";
import { db, oauthApplications } from "@/db";
import { randCompanyName, seed } from "@ngneat/falso";

/**
 * テスト用のミニアプリデータを生成する関数のパラメーター
 */
export interface GenerateTestMiniAppProps {
  seed?: string;
  name?: string;
  redirectURLs?: string;
  type?: string;
  disabled?: boolean;
  userId?: string;
}

/**
 * テスト用のミニアプリデータの型
 */
export type TestMiniApp = Awaited<ReturnType<typeof generateTestMiniApp>>;

/**
 * テスト用のミニアプリデータを生成する
 */
export async function generateTestMiniApp(
  props: GenerateTestMiniAppProps = {},
) {
  // Seed が指定されている場合、乱数を生成する
  if (props.seed) {
    seed(props.seed);
  }

  const name = props.name || `${randCompanyName()} Mini App`;
  const clientId = `test_client_${getId()}`;
  const clientSecret = `test_secret_${getId()}`;
  const redirectURLs =
    props.redirectURLs ||
    "https://example.com/callback,https://example.com/redirect";
  const type = props.type || "MINI_APP";
  const disabled = props.disabled ?? false;

  // テスト用のミニアプリを作成
  const [miniApp] = await db
    .insert(oauthApplications)
    .values({
      clientId,
      clientSecret,
      name,
      redirectURLs,
      type,
      disabled,
      userId: props.userId,
    })
    .returning();

  if (!miniApp) {
    throw new Error("ミニアプリの作成に失敗しました");
  }

  return miniApp;
}

/**
 * テスト用のミニアプリデータを複数生成する関数のパラメーター
 */
export interface GenerateTestMiniAppsProps
  extends Omit<GenerateTestMiniAppProps, "name"> {
  count: number;
  name?: (index: number) => string;
}

/**
 * テスト用のミニアプリデータを複数生成する
 */
export async function generateTestMiniApps(props: GenerateTestMiniAppsProps) {
  return Promise.all(
    Array.from({ length: props.count }).map((_, index) =>
      generateTestMiniApp({
        ...props,
        name: props.name?.(index),
      }),
    ),
  );
}

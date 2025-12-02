import { db, oauthApplications } from "@/db";
import { describe, expect, test } from "vitest";
import { getClientNameByClientId } from "./get-client-name-by-client-id";

async function insertOAuthApp(params: {
  clientId: string;
  clientSecret?: string;
  name: string;
  redirectURLs?: string;
  type?: string;
  metadata?: string | null;
  disabled?: boolean;
}) {
  await db
    .insert(oauthApplications)
    .values({
      clientId: params.clientId,
      clientSecret: params.clientSecret ?? "secret-123",
      name: params.name,
      redirectURLs: params.redirectURLs ?? "https://example.com/callback",
      type: params.type ?? "confidential",
      metadata: params.metadata ?? null,
      disabled: params.disabled ?? false,
    })
    .run();
}

describe("getClientNameByClientId", () => {
  test("存在する clientId から name を取得できる", async () => {
    const clientId = "test-client-001";
    const name = "テストミニアプリ";
    await insertOAuthApp({ clientId, name });

    const result = await getClientNameByClientId(clientId);
    expect(result).toBe(name);
  });

  test("存在しない clientId は undefined を返す", async () => {
    const result = await getClientNameByClientId("not-exist-client");
    expect(result).toBeUndefined();
  });

  test("空文字 clientId は undefined を返す", async () => {
    const result = await getClientNameByClientId("");
    expect(result).toBeUndefined();
  });
});

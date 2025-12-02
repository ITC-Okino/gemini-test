import { db, providerDivisions } from "@/db";
import { asc } from "drizzle-orm";

/**
 * 部門の一覧を取得する
 */
export async function listProviderDivisions() {
  // 権限チェック不要

  return db
    .select({
      id: providerDivisions.id,
      name: providerDivisions.name,
    })
    .from(providerDivisions)
    .orderBy(asc(providerDivisions.createdAt));
}

export type ListProviderDivisionsType = Awaited<
  ReturnType<typeof listProviderDivisions>
>;

/**
 * クライアントコンポーネントでImportすると例外を投げる
 */
if (process.env.NODE_ENV !== "test" && typeof window !== "undefined") {
  throw new Error("This is not available on the server");
}

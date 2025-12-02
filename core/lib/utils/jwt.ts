import jwt from "jsonwebtoken";

export type JWTPaylod = { uid: string; email?: string };

/**
 * アクセストークン、またはリフレッシュトークンを生成して返す。
 * アクセストークン： 有効期間は1週間。1週間ごとにrefresh tokenを使って再生成が必要。
 * リフレッシュトークン：有効期間は半年
 * @param payload
 * @returns
 */
export const generateToken = (
  payload: JWTPaylod,
  /**
   * 有効期限。未指定の場合はデフォルト値となる。
   */
  expiresIn: number, // seconds
) => {
  if (!process.env.ACCESS_TOKEN_SECRET) {
    throw new Error("Failed to get access token secret.");
  }
  return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn,
  });
};

/**
 * Tokenを検証する。
 * @param token
 * @param kind
 * @returns
 */
export const verifyToken = (token: string) => {
  if (!process.env.ACCESS_TOKEN_SECRET) {
    throw new Error("Failed to get access token secret.");
  }
  return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET) as JWTPaylod;
};

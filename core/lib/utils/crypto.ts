import crypto from "node:crypto";

// encryption algorithm
const algorithm = "aes-256-cbc";

// encryption key
// biome-ignore lint/style/noNonNullAssertion: <explanation>
const key = process.env.ENCRYPTION_KEY!;

export function encrypt(text: string) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, "utf8", "base64");
  encrypted += cipher.final("base64");
  return `${iv.toString("base64")}:${encrypted}`;
}

export function decrypt(text: string) {
  const [iv, encrypted] = text.split(":");
  const decipher = crypto.createDecipheriv(
    algorithm,
    key,
    Buffer.from(iv, "base64"),
  );
  let decrypted = decipher.update(encrypted, "base64", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

// 32桁の英数字のAPIキーを生成する。
// hash値と一緒に返す。
export function generateSecret() {
  // 16桁の英数字のランダム値を生成する.
  const secret = crypto.randomBytes(16).toString("hex");
  // 1方向のhash値を生成
  const hash = crypto.createHash("sha256").update(secret).digest("hex");
  return {
    secret,
    hash,
  };
}

// ハッシュ化されたsecretと一致することを検証する。
export function verifySecret({
  secret,
  hash,
}: {
  secret: string;
  hash: string;
}) {
  const checked = crypto.createHash("sha256").update(secret).digest("hex");
  return checked === hash;
}

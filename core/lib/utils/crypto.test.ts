import { randPassword } from "@ngneat/falso";
import { describe, expect, it } from "vitest";

import { decrypt, encrypt, generateSecret, verifySecret } from "./crypto";

describe("crypto.test", async () => {
  it.skip("Basic Test", async () => {
    const message = randPassword();
    const crypted = encrypt(message[0]);
    const decrypted = decrypt(crypted);
    expect(decrypted).toBe(message);
  });
  it("secret test", async () => {
    const { secret, hash } = generateSecret();

    const verified = verifySecret({ secret, hash });
    expect(verified).toBe(true);
  });
});

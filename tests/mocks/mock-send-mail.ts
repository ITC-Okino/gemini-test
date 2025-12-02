import { vi } from "vitest";

import * as LibMail from "@/core/lib/mail/send-mail";

/**
 * メール送信のモック
 */
export default function mockSendMail() {
  return vi.spyOn(LibMail, "sendMail").mockImplementation(async () => true);
}

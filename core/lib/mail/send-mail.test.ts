import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { logger } from "../logger";
import { sendMail } from "./send-mail";

declare const mockSendMailType: "rate-limit-exceeded" | null;

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: vi.fn(() => {
        if (mockSendMailType === "rate-limit-exceeded") {
          return { error: { name: "rate_limit_exceeded" } };
        }
        if (mockSendMailType === "server-error") {
          return { error: { name: "internal_server_error" } };
        }
        if (mockSendMailType === "other-error") {
          return { error: { name: "other_error" } };
        }

        return Promise.resolve({});
      }),
    },
  })),
}));

describe("sendMail", () => {
  beforeEach(() => {
    // logger.warnをスパイとして設定
    vi.spyOn(logger, "warn");
  });

  afterAll(() => {
    vi.clearAllMocks();
    vi.resetAllMocks();
    vi.unstubAllGlobals();
  });

  it("メール送信に成功した場合、trueを返す", async () => {
    vi.stubGlobal("mockSendMailType", null);
    const result = await sendMail({
      sendTo: ["test@example.com"],
      subject: "Test",
      type: "text",
      text: "Test message",
    });

    expect(result).toBe(true);
  });

  it("サーバーエラー(5xx)の場合、最大3回まで再試行する", async () => {
    vi.stubGlobal("mockSendMailType", "server-error");

    const result = await sendMail({
      sendTo: ["test@example.com"],
      subject: "Test",
      type: "text",
      text: "Test message",
    });

    expect(result).toBe(false);

    // メール送信の再試行を3回行ったことを確認
    expect(logger.warn).toHaveBeenCalledTimes(3);
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("メール送信の再試行 (1/3)"),
    );
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("メール送信の再試行 (2/3)"),
    );
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("メール送信の再試行 (3/3)"),
    );
  });

  it("レート制限(429)の場合、最大3回まで再試行する", async () => {
    vi.stubGlobal("mockSendMailType", "rate-limit-exceeded");
    const result = await sendMail({
      sendTo: ["test@example.com"],
      subject: "Test",
      type: "text",
      text: "Test message",
    });

    expect(result).toBe(false);

    // メール送信の再試行を3回行ったことを確認
    expect(logger.warn).toHaveBeenCalledTimes(3);
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("メール送信の再試行 (1/3)"),
    );
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("メール送信の再試行 (2/3)"),
    );
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("メール送信の再試行 (3/3)"),
    );
  });

  it("その他のエラーの場合、リトライしない", async () => {
    vi.stubGlobal("mockSendMailType", "other-error");
    const result = await sendMail({
      sendTo: ["test@example.com"],
      subject: "Test",
      type: "text",
      text: "Test message",
    });

    expect(result).toBe(false);
    expect(logger.warn).not.toHaveBeenCalled();
  });
});

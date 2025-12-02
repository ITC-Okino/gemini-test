import { DateTime } from "@/core/lib/date";
import { qstash } from "@/core/lib/upstash/client";
import { isCI, isDevelopment } from "@/core/lib/utils/process";
import { generateTestMerchants } from "@/tests/generators/generate-test-merchant";
import { randNumber } from "@ngneat/falso";
import { QstashRatelimitError } from "@upstash/qstash";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { queueCreatingPaymentSettlements } from "./queue-creating-payment-settlements";

vi.mock("@/core/lib/upstash/client", () => ({
  qstash: {
    publishJSON: vi.fn().mockResolvedValue({
      messageId: "test-message-id",
    }),
  },
}));

describe.skipIf(!isDevelopment || isCI)(
  "queueCreatingPaymentSettlements",
  async () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    const testDate = DateTime.fromObject({
      year: randNumber({ min: 1975, max: 2025 }),
      month: randNumber({ min: 1, max: 12 }),
      day: randNumber({ min: 1, max: 28 }),
    });

    const periodicDate = {
      from: testDate.startOf("month").toFormat("yyyyMMdd"),
      to: testDate.endOf("month").toFormat("yyyyMMdd"),
    };

    const testMerchants = await generateTestMerchants({
      count: 2,
    });

    it("正常系: 複数の加盟店IDに対して精算処理のキューイングができる", async () => {
      const merchantIds = testMerchants.map((merchant) => merchant.id);

      const result = await queueCreatingPaymentSettlements({
        merchantIds,
        periodicDate,
      });

      expect(result.items).toHaveLength(merchantIds.length);
      expect(result.errors).toHaveLength(0);
      expect(qstash.publishJSON).toHaveBeenCalledTimes(merchantIds.length);
      for (const merchantId of merchantIds) {
        expect(qstash.publishJSON).toHaveBeenCalledWith({
          url: `${process.env.NEXT_PUBLIC_APP_URL}/api/upstash/settlements/periodic`,
          deduplicationId: `settlement-periodic-${merchantId}-${periodicDate.from}`,
          body: { merchantId, periodicDate },
        });
      }
    });

    it("異常系: レート制限エラーが発生した場合はリトライされる", async () => {
      const merchantIds = [testMerchants[0].id];
      const rateLimitError = new QstashRatelimitError({
        limit: "3",
        remaining: "2",
        reset: "1",
      });

      vi.mocked(qstash.publishJSON)
        .mockRejectedValueOnce(rateLimitError)
        .mockRejectedValueOnce(rateLimitError)
        .mockResolvedValueOnce({
          messageId: "test-message-id",
        });

      const result = await queueCreatingPaymentSettlements({
        merchantIds,
        periodicDate,
      });

      expect(result.items).toHaveLength(1);
      expect(result.errors).toHaveLength(0);
      expect(qstash.publishJSON).toHaveBeenCalledTimes(3);
    });

    it("異常系: エラーが発生した場合はエラー情報を含むレスポンスが返される", async () => {
      const merchantIds = [testMerchants[0].id];

      vi.mocked(qstash.publishJSON).mockRejectedValue(
        new Error("Unexpected error"),
      );

      const result = await queueCreatingPaymentSettlements({
        merchantIds,
        periodicDate,
      });

      expect(result.items).toHaveLength(0);
      expect(result.errors).toHaveLength(1);
      expect(result.errors?.[0]).toBeInstanceOf(Error);
    });
  },
);

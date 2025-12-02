import { expect, it } from "vitest";
import { dbHealthCheck } from "./db-health-check";

it("Health Check Test", async () => {
  const result = await dbHealthCheck();
  expect(result).toBe(true);
});

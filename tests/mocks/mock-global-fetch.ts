import { vi } from "vitest";

export default function mockGlobalFetch({
  status,
  statusText,
  body,
}: {
  status: number;
  statusText?: string;
  body?: Record<string, unknown>;
}) {
  return vi
    .spyOn(global, "fetch")
    .mockImplementation(
      async () => new Response(JSON.stringify(body), { status, statusText }),
    );
}

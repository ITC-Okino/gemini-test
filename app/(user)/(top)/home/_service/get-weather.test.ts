import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { getWeather } from "./get-weather";

describe("get-weather.test.ts", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("天気情報を正しく取得できる", async () => {
    const mockData = {
      weather: [
        {
          icon: "01d",
          description: "晴れ",
        },
      ],
      main: {
        temp: 293.15, // 20℃相当
      },
      cod: 200,
    };

    // fetch をモック化
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const result = await getWeather();
    expect(result).toEqual({
      temperature: 20,
      iconURL: "/images/open-weather-icon/01d.png",
      description: "晴れ",
    });
  });
});

import { siteConfig } from "@/app/_config/site-config";
import { array, number, object, parse, string } from "valibot";

// レスポンスをパースするためのスキーマ
const OpenWeatherMapResponseSchema = object({
  weather: array(
    object({
      icon: string(),
      description: string(),
    }),
  ),
  main: object({
    temp: number(),
  }),
  cod: number(),
});

/**
 * OpenWeatherMap APIから天気情報を取得する
 */
export async function getWeather() {
  try {
    const apiKey = process.env.OPENWEATHERMAP_API_KEY;
    if (!apiKey) {
      throw new Error("OPENWEATHERMAP_API_KEYが設定されていません。");
    }

    const lat = siteConfig.provider.settings.center.latitude;
    const lon = siteConfig.provider.settings.center.longitude;

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&lang=ja`,
      {
        // 1時間キャッシュ
        next: { revalidate: 3600 },
      },
    );
    const unsafeData = await response.json();
    const data = parse(OpenWeatherMapResponseSchema, unsafeData);

    if (data.cod !== 200) {
      throw new Error("OpenWeatherMap APIから天気情報を取得できませんでした。");
    }

    // 気温を取得（ケルビン値）
    const temperatureKelvin = data.main.temp;
    // ケルビン値を摂氏に変換（小数点以下切り捨て）
    const temperature = Math.floor(temperatureKelvin - 273.15);

    // 天気アイコンのURLを取得
    const iconCode = data.weather[0].icon;
    const iconURL = `/images/open-weather-icon/${iconCode}.png`;

    return {
      temperature,
      iconURL,
      description: data.weather[0].description,
    };
  } catch {
    return null;
  }
}

export type GetWeatherReturnType = Awaited<ReturnType<typeof getWeather>>;

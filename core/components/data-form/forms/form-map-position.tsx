"use client";

import type { FieldMapPositionProperty, FormMode } from "@/core/types/fields";
import { get } from "es-toolkit/compat";
import React from "react";
import { useFormContext } from "react-hook-form";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { siteConfig } from "@/app/_config/site-config";
import { placeholders } from "@/core/lib/utils/placeholders";
import { isNil } from "es-toolkit";
import L from "leaflet";
import { Search } from "lucide-react";
import { Input } from "../../ui/input";
import { useToast } from "../../ui/use-toast";
import FormField from "../form-field";
import FormText from "./form-text";

export type FormMapPositionProps = {
  name: string;
  property: FieldMapPositionProperty;
  mode: FormMode;
};

// 緯度、経度の初期値
const INITIAL_LATITUDE = siteConfig.provider.settings.center.latitude;
const INITIAL_LONGITUDE = siteConfig.provider.settings.center.longitude;

/**
 * [概要]
 * 位置情報入力フォーム
 * 参考：https://react-leaflet.js.org/docs/example-draggable-marker/
 *
 * [補足]
 * - 緯度 -90 ~ 90
 * - 経度 -180 ~ 180
 */
export default function FormMapPosition({
  name,
  property,
  mode,
}: FormMapPositionProps) {
  const { toast } = useToast();

  const markerRef = React.useRef(null);
  // 住所検索の入力値
  const [searchQuery, setSearchQuery] = React.useState("");

  const [map, setMap] = React.useState<L.Map | null>(null);

  const { subText, ...formProperty } = property;

  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  // 住所検索
  async function handleSearch() {
    if (!searchQuery) return;

    try {
      const params = new URLSearchParams({
        q: searchQuery,
      });
      // 国土地理院ジオコーディングAPI
      const res = await fetch(
        `https://msearch.gsi.go.jp/address-search/AddressSearch?${params.toString()}`,
      );
      const data = await res.json();

      if (data && data.length > 0) {
        // APIは[経度, 緯度]の順で返すので注意
        const [longitude, latitude] = data[0].geometry.coordinates;

        const fixedLatitude = Number(latitude.toFixed(6));
        const fixedLongitude = Number(longitude.toFixed(6));

        setValue(latitudeName, fixedLatitude);
        setValue(longitudeName, fixedLongitude);

        // マップのピンの位置をcenterに設定
        if (map) {
          map.setView([fixedLatitude, fixedLongitude], 13);
        }
      } else {
        toast({
          variant: "destructive",
          title: "住所が見つかりませんでした",
          description: "別の住所で検索してください。",
        });
      }
    } catch (_) {
      toast({
        variant: "destructive",
        title: "住所検索でエラーが発生しました",
        description: "時間をおいて再度お試しください。",
      });
    }
  }

  // Enterキー押下時の処理
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  }

  // マーカーの移動イベントハンドラ
  const eventHandlers = React.useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          // マーカーの移動結果を保持する。
          // @ts-expect-error
          const { lat, lng } = marker.getLatLng();

          // 小数点以下6桁までの精度で値を保持する。
          setValue(latitudeName, Number(lat.toFixed(6)));
          setValue(longitudeName, Number(lng.toFixed(6)));
        }
      },
    }),
    [setValue],
  );

  const latitudeName = `${name}.latitude`;
  const longitudeName = `${name}.longitude`;

  // 個別のフィールドを監視
  const latitude = watch(latitudeName);
  const longitude = watch(longitudeName);

  const rootError = errors && get(errors, name);
  const latitudeError = errors && get(errors, latitudeName);
  const longitudeError = errors && get(errors, longitudeName);
  const childError =
    latitudeError?.message?.toString() || longitudeError?.message?.toString();

  // 緯度経度の入力値が変更されたらマップの表示位置を更新
  React.useEffect(() => {
    if (!map) return;
    // 数値として 0 も許容するため、null と undefined のみをチェックする
    if (isNil(latitude) || isNil(longitude)) return;
    map.setView([latitude, longitude]);
  }, [map, latitude, longitude]);

  if (mode === "display") {
    return (
      <FormField name={name} property={property} mode={mode}>
        <div>{latitude && longitude ? `${latitude} , ${longitude}` : ""}</div>
      </FormField>
    );
  }

  return (
    <FormField
      error={rootError?.message?.toString() || childError}
      htmlFor={latitudeName}
      mode={mode}
      name={name}
      property={formProperty}
    >
      <div className="flex w-full flex-col gap-2">
        {/* 住所検索 */}
        <div className="relative">
          <Search className="-translate-y-1/2 absolute top-1/2 left-3 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholders.addressSearch}
            className="pl-9"
          />
        </div>

        <MapContainer
          center={{
            lat: latitude ?? INITIAL_LATITUDE,
            lng: longitude ?? INITIAL_LONGITUDE,
          }}
          zoom={13}
          style={{ height: "300px", width: "100%", zIndex: 20 }}
          scrollWheelZoom={true}
          className="mt-2"
          ref={setMap}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker
            draggable={true}
            eventHandlers={eventHandlers}
            icon={L.icon({
              iconUrl: "/images/marker-icon-2x.png",
              iconSize: [25, 41],
              iconAnchor: [12, 41],
              popupAnchor: [1, -34],
              tooltipAnchor: [16, -28],
            })}
            position={{
              lat: latitude ?? INITIAL_LATITUDE,
              lng: longitude ?? INITIAL_LONGITUDE,
            }}
            ref={markerRef}
          >
            <Popup>
              <span>マーカーを移動して位置を検索</span>
            </Popup>
          </Marker>
        </MapContainer>
        {subText && <p className="mt-2 text-muted-foreground">{subText}</p>}
        {/* 緯度 */}
        <FormText
          mode={mode}
          name={latitudeName}
          property={{
            label: "緯度",
            type: "number",
            step: "0.000001", // 小数点以下6桁まで
            placeholder: property.placeholder || INITIAL_LATITUDE.toString(),
          }}
          suppressError={true}
        />
        {/* 経度 */}
        <FormText
          mode={mode}
          name={longitudeName}
          property={{
            label: "経度",
            type: "number",
            step: "0.000001", // 小数点以下6桁まで
            placeholder: property.placeholder || INITIAL_LONGITUDE.toString(),
          }}
          suppressError={true}
        />
      </div>
    </FormField>
  );
}

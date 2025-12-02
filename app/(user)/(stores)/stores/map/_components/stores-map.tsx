"use client";

import { siteConfig } from "@/app/_config/site-config";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";
import { Button } from "@/core/components/ui/button";
import { getGeolocationCurrentPosition } from "@/core/lib/utils/geo";
import { Locate } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import type { ListStoresType } from "../_service/list-stores";

export type StoresMapProps = {
  result: ListStoresType;
  isFilterBounds: boolean;
};

// 緯度、経度の初期値
const INITIAL_LATITUDE = siteConfig.provider.settings.center.latitude;
const INITIAL_LONGITUDE = siteConfig.provider.settings.center.longitude;

/**
 * [概要]
 * 店舗マップコンポーネント
 */
export default function StoresMap({ result, isFilterBounds }: StoresMapProps) {
  const { isPending, refreshWithSearchParam } = useSearchParamsRefresh();

  // マップインスタンス
  const [map, setMap] = useState<L.Map | null>(null);

  // 関数をコンポーネントのトップレベルで定義し、useCallbackでメモ化
  const handleUpdateMapBounds = useCallback(
    (bounds: L.LatLngBounds) => {
      refreshWithSearchParam(
        {
          appends: [
            { name: "south", values: [bounds.getSouth().toString()] },
            { name: "west", values: [bounds.getWest().toString()] },
            { name: "north", values: [bounds.getNorth().toString()] },
            { name: "east", values: [bounds.getEast().toString()] },
          ],
        },

        {
          // boundsは頻繁に更新されるため、replaceをtrueにする
          replace: true,
        },
      );
    },
    [refreshWithSearchParam],
  );

  // 現在地へ移動する
  const handleMoveToCurrentPosition = useCallback(async () => {
    if (!map) return;

    try {
      // 現在位置を取得
      const geoPosition = await getGeolocationCurrentPosition();
      const newCenter = {
        lat: geoPosition.coords.latitude,
        lng: geoPosition.coords.longitude,
      };
      map.setView(newCenter, map.getZoom());
    } catch (_) {
      // 現在位置が取得できなかった場合は初期値に戻す
      const newCenter = {
        lat: INITIAL_LATITUDE,
        lng: INITIAL_LONGITUDE,
      };
      map.setView(newCenter, map.getZoom());
    }
  }, [map]);

  // 初期表示・マップの表示範囲変更時の反映
  useEffect(() => {
    (async () => {
      // フィルターが存在する場合はスキップ
      if (isFilterBounds) return;

      // 位置情報を取得する（許可がない場合はリクエストする）
      try {
        const geoPosition = await getGeolocationCurrentPosition();
        const newCenter = {
          lat: geoPosition.coords.latitude,
          lng: geoPosition.coords.longitude,
        };

        if (map) {
          map.setView(newCenter, map.getZoom());
        }
      } catch (_) {
        // 位置情報が許可されなかった場合は初期表示位置を設定
        const bounds = map?.getBounds();
        if (bounds) {
          handleUpdateMapBounds(bounds);
        }
      }
    })();
  }, [map, handleUpdateMapBounds, isFilterBounds]);

  function MapEvents() {
    useMapEvents({
      moveend: (e) => {
        // isPendingの場合は新しい更新をスキップ
        if (isPending) return;

        const bounds = e.target.getBounds();
        // マップの表示範囲を更新
        handleUpdateMapBounds(bounds);
      },
    });
    return null;
  }

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={{
          // 初期値は自治体情報の緯度経度
          lat: INITIAL_LATITUDE,
          lng: INITIAL_LONGITUDE,
        }}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
        zoom={16} // 約1km範囲（画面幅375pxの場合）
        ref={setMap} // マップインスタンスを保存
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {result.map((store) => (
          <Marker
            key={store.id}
            icon={L.icon({
              iconUrl: "/images/marker-icon-2x.png",
              iconSize: [25, 41], // アイコンサイズ
              iconAnchor: [12, 41], // アイコンのアンカー位置
              popupAnchor: [0, -46], // ポップアップのアンカー位置
              tooltipAnchor: [16, -28], // ツールチップのアンカー位置
            })}
            position={{
              lat: store.latitude,
              lng: store.longitude,
            }}
          >
            <Popup closeButton={false}>
              <Link href={`/stores/${store.id}`}>
                <span className="font-light text-foreground text-xs">
                  {store.name}
                </span>
              </Link>
            </Popup>
          </Marker>
        ))}
        <MapEvents />
      </MapContainer>

      {/* 現在地へ移動するボタン */}
      <Button
        variant="outline"
        size="icon"
        className="absolute right-4 bottom-4 z-10 h-9 w-9"
        onClick={handleMoveToCurrentPosition}
      >
        <Locate className="size-4" />
      </Button>
    </div>
  );
}

"use client";

import { MapContainer, Marker, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

type Props = {
  latitude: number;
  longitude: number;
};

/**
 * [概要]
 * 店舗の位置を表示する地図コンポーネント
 */
export default function StoreMap({ latitude, longitude }: Props) {
  if (!latitude || !longitude) {
    return null;
  }

  return (
    <MapContainer
      center={{
        lat: latitude,
        lng: longitude,
      }}
      zoom={16}
      style={{
        height: "100%",
        width: "100%",
      }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker
        icon={L.icon({
          iconUrl: "/images/marker-icon-2x.png",
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          tooltipAnchor: [16, -28],
        })}
        position={{
          lat: latitude,
          lng: longitude,
        }}
      />
    </MapContainer>
  );
}

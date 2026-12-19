"use client";

import { icon } from "leaflet";
import { MapContainer, Marker, TileLayer, Tooltip, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./LocationMap.module.css";

// The pin's tip is 35px down the image; the rest is its shadow.
const pin = icon({
  iconUrl: "/images/icons/map-pin.svg",
  iconSize: [27, 41],
  iconAnchor: [13.5, 35],
  tooltipAnchor: [0, -39],
});

export default function LeafletMap({ address, position }) {
  return (
    <MapContainer
      center={position}
      zoom={14}
      scrollWheelZoom={false}
      zoomControl={false}
      className={styles.map}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {/* Bottom left, so the buttons don't touch the address label on phones. */}
      <ZoomControl position="bottomleft" />
      <Marker position={position} icon={pin} alt="" interactive={false} keyboard={false}>
        <Tooltip permanent direction="top" opacity={1} className={styles.address}>
          {address}
        </Tooltip>
      </Marker>
    </MapContainer>
  );
}

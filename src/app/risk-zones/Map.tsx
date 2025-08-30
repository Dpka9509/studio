
"use client";

import { MapContainer, TileLayer, Marker, Polygon, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";

// Fix Leaflet default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

const zoneOptions = {
  high: { color: "red", fillColor: "red", fillOpacity: 0.3 },
  moderate: { color: "orange", fillColor: "yellow", fillOpacity: 0.3 },
  low: { color: "green", fillColor: "green", fillOpacity: 0.3 },
};

interface MapUpdaterProps {
  position: [number, number] | null;
}

function MapUpdater({ position }: MapUpdaterProps) {
    const map = useMap();
    useEffect(() => {
        if (position) {
            map.flyTo(position, map.getZoom());
        }
    }, [position, map]);
    return null;
}


interface MapProps {
    position: [number, number] | null;
    riskZones: {
        high: L.LatLngExpression[];
        moderate: L.LatLngExpression[];
        low: L.LatLngExpression[];
    };
}

export default function Map({ position, riskZones }: MapProps) {
  const defaultPosition: [number, number] = [34.0522, -118.2437]; // Default to LA
  const currentPosition = position || defaultPosition;

  return (
    <MapContainer center={currentPosition} zoom={14} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      
      {/* User Marker */}
      {position && <Marker position={position} />}

      {/* Risk Zones */}
      <Polygon positions={riskZones.high} pathOptions={zoneOptions.high} />
      <Polygon positions={riskZones.moderate} pathOptions={zoneOptions.moderate} />
      <Polygon positions={riskZones.low} pathOptions={zoneOptions.low} />

      <MapUpdater position={position} />
    </MapContainer>
  );
}


"use client";

import "leaflet/dist/leaflet.css";
import L, { LatLngExpression } from "leaflet";
import { MapContainer, TileLayer, Marker, Polygon, Tooltip, useMap } from "react-leaflet";
import { useEffect } from "react";

// Fix for default icon issue with Leaflet and Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});


type RiskLevel = "high" | "moderate" | "low";

const riskZones = {
    high: [
        { lat: 34.05, lng: -118.25 },
        { lat: 34.06, lng: -118.25 },
        { lat: 34.06, lng: -118.24 },
        { lat: 34.05, lng: -118.24 },
    ],
    moderate: [
        { lat: 34.04, lng: -118.26 },
        { lat: 34.05, lng: -118.26 },
        { lat: 34.05, lng: -118.25 },
        { lat: 34.04, lng: -118.25 },
    ],
    low: [
        { lat: 34.06, lng: -118.26 },
        { lat: 34.07, lng: -118.26 },
        { lat: 34.07, lng: -118.25 },
        { lat: 34.06, lng: -118.25 },
    ]
};

const zoneOptions = {
    high: { color: "red", fillColor: "red", fillOpacity: 0.2 },
    moderate: { color: "yellow", fillColor: "yellow", fillOpacity: 0.2 },
    low: { color: "green", fillColor: "green", fillOpacity: 0.2 }
};


type MapProps = {
    location: { lat: number, lng: number } | null;
}

function MapUpdater({ center }: { center: LatLngExpression }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center);
    }, [center, map]);
    return null;
}

export default function Map({ location }: MapProps) {
  const defaultPosition: [number, number] = [34.0522, -118.2437]; // Default to LA
  const currentPosition = location ? [location.lat, location.lng] as [number, number] : defaultPosition;
  
  return (
    <MapContainer center={currentPosition} zoom={13} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      
      {location && <Marker position={[location.lat, location.lng]}><Tooltip>Your Location</Tooltip></Marker>}
      
      <Polygon pathOptions={zoneOptions.high} positions={riskZones.high.map(p => [p.lat, p.lng] as [number, number])}>
        <Tooltip sticky>High Risk Zone</Tooltip>
      </Polygon>
      <Polygon pathOptions={zoneOptions.moderate} positions={riskZones.moderate.map(p => [p.lat, p.lng] as [number, number])}>
        <Tooltip sticky>Moderate Risk Zone</Tooltip>
      </Polygon>
      <Polygon pathOptions={zoneOptions.low} positions={riskZones.low.map(p => [p.lat, p.lng] as [number, number])}>
        <Tooltip sticky>Low Risk Zone</Tooltip>
      </Polygon>

      <MapUpdater center={currentPosition} />
    </MapContainer>
  );
}

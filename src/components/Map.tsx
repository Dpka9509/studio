"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Polygon, Tooltip } from "react-leaflet";
import { useLocation } from "@/hooks/use-location";
import { Loader2 } from "lucide-react";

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


export default function Map() {
  const { location, isLocating } = useLocation();
  const defaultPosition: [number, number] = [34.0522, -118.2437]; // Default to LA
  const currentPosition = location ? [location.lat, location.lng] : defaultPosition;
  
  if (isLocating && !location) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-muted">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      )
  }

  return (
    <MapContainer center={currentPosition} zoom={13} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {location && <Marker position={[location.lat, location.lng]}><Tooltip>Your Location</Tooltip></Marker>}
      
      <Polygon pathOptions={zoneOptions.high} positions={riskZones.high.map(p => [p.lat, p.lng])}>
        <Tooltip sticky>High Risk Zone</Tooltip>
      </Polygon>
      <Polygon pathOptions={zoneOptions.moderate} positions={riskZones.moderate.map(p => [p.lat, p.lng])}>
        <Tooltip sticky>Moderate Risk Zone</Tooltip>
      </Polygon>
      <Polygon pathOptions={zoneOptions.low} positions={riskZones.low.map(p => [p.lat, p.lng])}>
        <Tooltip sticky>Low Risk Zone</Tooltip>
      </Polygon>
    </MapContainer>
  );
}

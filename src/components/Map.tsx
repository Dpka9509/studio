
"use client";

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';

// Leaflet's default icon doesn't work well with Webpack, so we need to fix it.
import 'leaflet/dist/images/marker-icon-2x.png';
import 'leaflet/dist/images/marker-shadow.png';

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png').default,
  iconUrl: require('leaflet/dist/images/marker-icon.png').default,
  shadowUrl: require('leaflet/dist/images/marker-shadow.png').default,
});


interface MapProps {
  location: { lat: number, lng: number } | null;
}

// A component to automatically recenter the map when the location prop changes
function RecenterAutomatically({lat, lng}: {lat: number, lng: number}) {
  const map = useMap();
  useEffect(() => {
     map.setView([lat, lng]);
  }, [lat, lng, map]);
  return null;
}

export default function Map({ location }: MapProps) {
  const currentPosition: [number, number] = location ? [location.lat, location.lng] : [51.505, -0.09]; // Default to London if no location
  
  return (
    <MapContainer center={currentPosition} zoom={13} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {location && (
        <>
          <Marker position={currentPosition} />
          <RecenterAutomatically lat={location.lat} lng={location.lng} />
        </>
      )}
    </MapContainer>
  );
}

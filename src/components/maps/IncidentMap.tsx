"use client";

import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const zones = [
    { name: "Mumbai", position: [19.0760, 72.8777], type: "High Risk", color: "red", radius: 50000 },
    { name: "Kolkata", position: [22.5726, 88.3639], type: "Moderate Risk", color: "yellow", radius: 40000 },
    { name: "Delhi", position: [28.7041, 77.1025], type: "Safe", color: "green", radius: 30000 },
    { name: "Pune", position: [18.5204, 73.8567], type: "Safe", color: "green", radius: 30000 }
];

const IncidentMap = () => {
  const center: [number, number] = [22.9734, 78.6569]; // Centered on India

  return (
    <MapContainer center={center} zoom={5} style={{ height: '100%', width: '100%', borderRadius: '0 0 0.5rem 0.5rem' }}>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      {zones.map(zone => (
        <Circle
          key={zone.name}
          center={zone.position as [number, number]}
          pathOptions={{ color: zone.color, fillColor: zone.color, fillOpacity: 0.3 }}
          radius={zone.radius}
        >
          <Popup>
            <div className="text-card-foreground">
                <h3 className="font-bold">{zone.name}</h3>
                <p>Status: <span style={{color: zone.color}}>{zone.type}</span></p>
            </div>
          </Popup>
        </Circle>
      ))}
    </MapContainer>
  );
};

export default IncidentMap;


"use client";

import { useState, useEffect } from "react";
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useLocation } from "@/hooks/use-location";

const Map = dynamic(() => import('./Map'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-muted">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  )
});

// Risk Zones (polygons)
const riskZones = {
  high: [
    [34.05, -118.25],
    [34.06, -118.25],
    [34.06, -118.24],
    [34.05, -118.24],
  ],
  moderate: [
    [34.04, -118.26],
    [34.05, -118.26],
    [34.05, -118.25],
    [34.04, -118.25],
  ],
  low: [
    [34.06, -118.26],
    [34.07, -118.26],
    [34.07, -118.25],
    [34.06, -118.25],
  ],
};

export default function RiskZonesPage() {
  const { location, isLocating } = useLocation();

  const currentPosition = location ? [location.lat, location.lng] : null;

  return (
    <div className="container max-w-4xl py-8">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Risk Zone Map</CardTitle>
          <CardDescription>
            This map shows nearby risk zones. Your location is marked with a blue dot.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="aspect-video w-full bg-muted">
            {isLocating && !currentPosition ? (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : (
              <Map position={currentPosition} riskZones={riskZones} />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

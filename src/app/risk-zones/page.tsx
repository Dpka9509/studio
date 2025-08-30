
"use client";

import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoogleMap, useJsApiLoader, Marker, Polygon } from '@react-google-maps/api';

type RiskLevel = "high" | "moderate" | "low";

const containerStyle = {
  width: '100%',
  height: '100%'
};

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
}

const zoneOptions = {
    high: {
        fillColor: "red",
        strokeColor: "red",
        fillOpacity: 0.2,
        strokeOpacity: 0.5,
        strokeWeight: 2,
    },
    moderate: {
        fillColor: "yellow",
        strokeColor: "yellow",
        fillOpacity: 0.2,
        strokeOpacity: 0.5,
        strokeWeight: 2,
    },
    low: {
        fillColor: "green",
        strokeColor: "green",
        fillOpacity: 0.2,
        strokeOpacity: 0.5,
        strokeWeight: 2,
    }
}

export default function RiskZonesPage() {
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isLocating, setIsLocating] = useState(true);
  const [notifications, setNotifications] = useState({
    high: true,
    moderate: true,
    low: false,
  });
  const { toast } = useToast();

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
  })

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({lat: latitude, lng: longitude});
          setIsLocating(false);
        },
        (error) => {
          console.warn("Could not get location:", error.message);
          toast({
            variant: "destructive",
            title: "Location Error",
            description: "Could not fetch your location. Please ensure location services are enabled.",
          });
          setIsLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
        toast({
            variant: "destructive",
            title: "Location Error",
            description: "Geolocation is not supported by your browser.",
        });
        setIsLocating(false);
    }
  }, [toast]);

  const handleToggle = (level: RiskLevel) => {
    setNotifications(prev => ({ ...prev, [level]: !prev[level] }));
  };

  const simulateZoneEntry = (level: RiskLevel) => {
    if (notifications[level]) {
        toast({
            variant: level === 'high' ? "destructive" : "default",
            title: `Entering ${level.charAt(0).toUpperCase() + level.slice(1)} Risk Zone`,
            description: `You have entered a ${level}-risk area. Please be cautious.`,
        });
    }
  };

  return (
    <div className="container max-w-4xl py-8">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Risk Zone Map</CardTitle>
          <CardDescription>This map shows nearby risk zones. Your location is marked with a blue dot.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-muted">
             {isLoaded ? (
                <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={location || { lat: 34.0522, lng: -118.2437 }} // Default to LA
                    zoom={13}
                >
                    {location && <Marker position={location} />}
                    <Polygon paths={riskZones.high} options={zoneOptions.high} />
                    <Polygon paths={riskZones.moderate} options={zoneOptions.moderate} />
                    <Polygon paths={riskZones.low} options={zoneOptions.low} />
                </GoogleMap>
             ) : <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 animate-spin text-primary" />}
          </div>
           <div className="flex items-center justify-center space-x-2 bg-muted p-3 rounded-lg mt-4">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              {isLocating ? (
                  <div className="flex items-center text-muted-foreground">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      <span>Fetching your location...</span>
                  </div>
              ) : location ? (
                   <span className="font-mono text-foreground">{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</span>
              ) : (
                  <span className="text-red-500">Location not available</span>
              )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>Enable or disable notifications for different risk levels.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-red-100/50 dark:bg-red-900/20">
            <Label htmlFor="high-risk" className="font-bold text-red-700 dark:text-red-300">High Risk</Label>
            <Switch id="high-risk" checked={notifications.high} onCheckedChange={() => handleToggle("high")} />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-100/50 dark:bg-yellow-900/20">
            <Label htmlFor="moderate-risk" className="font-bold text-yellow-700 dark:text-yellow-400">Moderate Risk</Label>
            <Switch id="moderate-risk" checked={notifications.moderate} onCheckedChange={() => handleToggle("moderate")} />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-green-100/50 dark:bg-green-900/20">
            <Label htmlFor="low-risk" className="font-bold text-green-700 dark:text-green-400">Low Risk</Label>
            <Switch id="low-risk" checked={notifications.low} onCheckedChange={() => handleToggle("low")} />
          </div>
        </CardContent>
      </Card>
      
      <Card className="mt-8">
          <CardHeader>
            <CardTitle>Test Notifications</CardTitle>
            <CardDescription>Simulate entering a risk zone to test your notification settings.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button variant="destructive" onClick={() => simulateZoneEntry('high')}>Test High Risk</Button>
            <Button className="bg-yellow-500 hover:bg-yellow-600 text-black" onClick={() => simulateZoneEntry('moderate')}>Test Moderate Risk</Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={() => simulateZoneEntry('low')}>Test Low Risk</Button>
          </CardContent>
      </Card>
    </div>
  );
}


"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "@/hooks/use-location";

type RiskLevel = "high" | "moderate" | "low";

// Dynamically import the Map component to ensure it's only loaded on the client side.
const Map = dynamic(() => import('@/components/Map'), { 
  ssr: false,
  loading: () => <div className="aspect-video w-full bg-muted flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
});


export default function RiskZonesPage() {
  const [notifications, setNotifications] = useState({
    high: true,
    moderate: true,
    low: false,
  });
  const { toast } = useToast();
  const { location, isLocating } = useLocation();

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
       <style jsx global>{`
        @import 'leaflet/dist/leaflet.css';
      `}</style>
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Risk Zone Map</CardTitle>
          <CardDescription>This map shows nearby risk zones. Your location is marked with a blue dot.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="aspect-video w-full bg-muted">
            <Map location={location} />
          </div>
           <div className="flex items-center justify-center space-x-2 bg-muted/50 p-3">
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

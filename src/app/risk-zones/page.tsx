
"use client";

import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import Image from 'next/image';
import { MapPin, Loader2, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

type RiskLevel = "high" | "moderate" | "low";

export default function RiskZonesPage() {
  const [location, setLocation] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(true);
  const [notifications, setNotifications] = useState({
    high: true,
    moderate: true,
    low: false,
  });
  const { toast } = useToast();

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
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
            <Image src="https://picsum.photos/seed/map/1200/800" alt="Map of risk zones" layout="fill" objectFit="cover" data-ai-hint="map city" />
             <div className="absolute inset-0 bg-red-500/20" style={{clipPath: 'polygon(20% 15%, 40% 10%, 55% 30%, 45% 45%, 25% 35%)'}}></div>
             <div className="absolute inset-0 bg-yellow-500/20" style={{clipPath: 'polygon(60% 40%, 85% 35%, 90% 60%, 70% 70%, 55% 55%)'}}></div>
             <div className="absolute inset-0 bg-green-500/10" style={{clipPath: 'polygon(5% 70%, 30% 65%, 40% 85%, 15% 95%)'}}></div>
            {location && <div className="absolute w-4 h-4 bg-blue-500 rounded-full border-2 border-white" style={{top: '50%', left: '50%', transform: 'translate(-50%, -50%)'}}></div>}
          </div>
           <div className="flex items-center justify-center space-x-2 bg-muted p-3 rounded-lg mt-4">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              {isLocating ? (
                  <div className="flex items-center text-muted-foreground">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      <span>Fetching your location...</span>
                  </div>
              ) : location ? (
                   <span className="font-mono text-foreground">{location}</span>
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


"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Loader2, Navigation, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

const mockPoliceStations = [
  {
    id: 1,
    name: "Central Police Station",
    distance: "1.2 km",
    address: "123 Main St, Anytown",
    rating: 4.5,
  },
  {
    id: 2,
    name: "East Precinct",
    distance: "2.5 km",
    address: "456 Oak Ave, Anytown",
    rating: 4.2,
  },
  {
    id: 3,
    name: "Westside Substation",
    distance: "3.8 km",
    address: "789 Pine Ln, Anytown",
    rating: 4.0,
  },
    {
    id: 4,
    name: "North Division",
    distance: "4.1 km",
    address: "101 Maple Rd, Anytown",
    rating: 4.8,
  },
];


export default function NearbyPolicePage() {
  const [location, setLocation] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(true);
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
            description: "Could not fetch your location.",
          });
          setIsLocating(false);
        },
        { enableHighAccuracy: true }
      );
    } else {
      toast({
        variant: "destructive",
        title: "Unsupported",
        description: "Geolocation is not supported by your browser.",
      });
      setIsLocating(false);
    }
  }, [toast]);

  const handleGetDirections = (address: string) => {
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
    window.open(googleMapsUrl, "_blank");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="relative h-1/2 md:h-2/3 w-full bg-muted">
        <Image
          src="https://picsum.photos/seed/map/1200/800"
          alt="Map of nearby police stations"
          layout="fill"
          objectFit="cover"
          data-ai-hint="map city"
        />
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <div className="text-center text-white p-4 rounded-lg bg-black/50 backdrop-blur-sm">
                <h1 className="text-2xl font-bold">Nearby Police Stations</h1>
                <p className="text-sm">Your safety is our priority</p>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-background p-4">
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Stations Near You</h2>
            <div className="flex items-center text-sm text-muted-foreground">
              {isLocating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  <span>Locating...</span>
                </>
              ) : location ? (
                <>
                    <MapPin className="mr-2 h-4 w-4" />
                    <span>{location}</span>
                </>
              ) : (
                <span className="text-red-500">Location Off</span>
              )}
            </div>
        </div>
        
        <div className="space-y-4">
          {mockPoliceStations.map((station) => (
            <Card key={station.id} className="shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{station.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{station.address}</p>
                   <div className="flex items-center gap-4 mt-2">
                        <Badge variant="secondary">{station.distance}</Badge>
                        <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="text-sm font-medium">{station.rating}</span>
                        </div>
                    </div>
                </div>
                <Button 
                    size="sm"
                    className="shrink-0"
                    onClick={() => handleGetDirections(station.address)}
                    aria-label={`Get directions to ${station.name}`}
                >
                  <Navigation className="mr-2 h-4 w-4" />
                  Directions
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

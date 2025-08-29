
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Loader2 } from "lucide-react";

export default function EmergencyPage() {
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


  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] bg-background p-4">
       <div className="relative flex items-center justify-center">
            <Button
            variant="destructive"
            className="relative w-64 h-64 rounded-full shadow-2xl bg-red-600 hover:bg-red-700 text-white text-4xl font-bold
                       animate-pulse-strong"
            >
            <div className="absolute inset-0 rounded-full bg-red-600/50 animate-ping-slow"></div>
            PANIC
          </Button>
        </div>
        <p className="text-center text-muted-foreground mt-12">
            Press in case of emergency.
        </p>

        <div className="mt-8 w-full max-w-sm text-center">
            <h3 className="text-lg font-semibold mb-2">Your Current Location</h3>
            <div className="flex items-center justify-center space-x-2 bg-muted p-3 rounded-lg">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                {isLocating ? (
                    <div className="flex items-center text-muted-foreground">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        <span>Fetching location...</span>
                    </div>
                ) : location ? (
                     <span className="font-mono text-foreground">{location}</span>
                ) : (
                    <span className="text-destructive-foreground">Location not available</span>
                )}
            </div>
        </div>

      <style jsx>{`
        @keyframes pulse-strong {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 20px 30px rgba(220, 38, 38, 0);
          }
        }
        .animate-pulse-strong {
          animation: pulse-strong 2s infinite;
        }

         @keyframes ping-slow {
          75%, 100% {
            transform: scale(1.8);
            opacity: 0;
          }
        }
        .animate-ping-slow {
          animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}

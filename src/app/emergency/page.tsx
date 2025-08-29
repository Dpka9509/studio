
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Loader2, Info, BellRing, BellOff } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function EmergencyPage() {
  const [location, setLocation] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(true);
  const [isAlertActive, setIsAlertActive] = useState(false);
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

  const handlePanicClick = () => {
    setIsAlertActive(prevState => !prevState);
    if (!isAlertActive) {
      toast({
        title: "Emergency Alert Activated",
        description: "Your location has been shared with authorities. Help is on the way.",
        duration: 5000,
        variant: "destructive",
      });
    } else {
        toast({
            title: "Alert Cancelled",
            description: "Your emergency alert has been cancelled.",
            duration: 3000
        });
    }
  }


  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] bg-background p-4">
      <Alert className={cn(
          "max-w-xl mb-8 border-yellow-200 bg-yellow-50 text-yellow-800 [&>svg]:text-yellow-600",
          isAlertActive && "border-red-200 bg-red-50 text-red-800 [&>svg]:text-red-600"
        )}>
        {isAlertActive ? <BellOff className="h-4 w-4" /> : <Info className="h-4 w-4" />}
        <AlertTitle>{isAlertActive ? "Alert is Active" : "For Demonstration Purposes Only"}</AlertTitle>
        <AlertDescription>
         {isAlertActive ? "Press the button below to cancel the alert." : "This is a demo. Pressing the button will not contact emergency services."}
        </AlertDescription>
      </Alert>

       <div className="relative flex items-center justify-center">
            <Button
              variant={isAlertActive ? "secondary" : "destructive"}
              className={cn(
                "relative w-64 h-64 rounded-full shadow-2xl text-white text-4xl font-bold border-8 border-white/50",
                 isAlertActive ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700 animate-pulse-strong"
              )}
              onClick={handlePanicClick}
            >
            {!isAlertActive && <div className="absolute inset-0 rounded-full bg-red-600/50 animate-ping-slow"></div>}
            <div className="flex flex-col items-center gap-2">
              {isAlertActive ? <BellOff className="w-16 h-16"/> : <BellRing className="w-16 h-16"/>}
              <span>{isAlertActive ? "STOP" : "PANIC"}</span>
            </div>
          </Button>
        </div>
        <p className="text-center text-muted-foreground mt-12 max-w-sm">
            {isAlertActive ? "An alert is currently active. Press stop to cancel." : "Press and hold in case of emergency. Your location will be shared with authorities."}
        </p>

        <Card className="mt-8 w-full max-w-sm text-center shadow-md">
            <CardContent className="p-4">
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
                      <span className="text-red-500">Location not available</span>
                  )}
              </div>
            </CardContent>
        </Card>

      <style jsx>{`
        @keyframes pulse-strong {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 20px 40px rgba(220, 38, 38, 0);
          }
        }
        .animate-pulse-strong {
          animation: pulse-strong 2s infinite;
        }

         @keyframes ping-slow {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        .animate-ping-slow {
          animation: ping-slow 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}


"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Loader2, Info, BellRing, BellOff } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useLocation } from "@/hooks/use-location";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc, serverTimestamp, addDoc, collection } from "firebase/firestore";

export default function EmergencyPage() {
  const [isAlertActive, setIsAlertActive] = useState(false);
  const { toast } = useToast();
  const { location, placeName, isLocating } = useLocation();
  const [user] = useAuthState(auth);
  const locationUpdateInterval = useRef<NodeJS.Timeout | null>(null);
  
  const confirmationMessages = [
    "Your location has been shared with authorities. Help is on the way.",
    "Emergency services have been dispatched to your current location.",
    "Your alert has been received. Responders are being mobilized.",
    "Stay safe. Authorities have your location and are en route.",
  ];
  
  useEffect(() => {
    // Cleanup interval on component unmount
    return () => {
      if (locationUpdateInterval.current) {
        clearInterval(locationUpdateInterval.current);
      }
    };
  }, []);

  const updatePanicState = async (active: boolean) => {
    if (!user || !location) return;

    try {
        const alertRef = doc(db, "panic_alerts", user.uid);
        const alertData = {
            active,
            userId: user.uid,
            userName: user.displayName,
            userAvatar: user.photoURL,
            location: {
                lat: location.lat,
                lng: location.lng,
            },
            placeName: placeName,
            updatedAt: serverTimestamp(),
        };
        await setDoc(alertRef, alertData, { merge: true });

        // Create a notification only when the alert is first activated
        if (active) {
            await addDoc(collection(db, "notifications"), {
                type: "panic_alert",
                title: "Panic Alert Activated!",
                message: `${user.displayName || "A user"} has activated their panic button at ${placeName || 'an unknown location'}.`,
                userId: user.uid,
                createdAt: serverTimestamp(),
                read: false,
            });
        }
    } catch(error) {
        console.error("Failed to update panic state", error);
        toast({
            variant: "destructive",
            title: "Network Error",
            description: "Could not update your alert status."
        })
    }
  }

  const handlePanicClick = () => {
    const newAlertState = !isAlertActive;
    
    if (newAlertState) {
        if (!location) {
            toast({
                variant: "destructive",
                title: "Location Needed",
                description: "Cannot activate panic alert without your location.",
            });
            return;
        }

      const randomMessage = confirmationMessages[Math.floor(Math.random() * confirmationMessages.length)];
      toast({
        title: "Emergency Alert Activated",
        description: randomMessage,
        duration: 5000,
        variant: "destructive",
      });
      // Immediately send first update
      updatePanicState(true);
      // Then update every 10 seconds
      locationUpdateInterval.current = setInterval(() => {
          // This periodic update does not create new notifications
          if (!user || !location) return;
          const alertRef = doc(db, "panic_alerts", user.uid);
          setDoc(alertRef, {
              location: { lat: location.lat, lng: location.lng },
              placeName: placeName,
              updatedAt: serverTimestamp()
          }, { merge: true });
      }, 10000);

    } else {
        toast({
            title: "Alert Cancelled",
            description: "Your emergency alert has been cancelled.",
            duration: 3000
        });
        if (locationUpdateInterval.current) {
            clearInterval(locationUpdateInterval.current);
        }
        updatePanicState(false);
    }
    setIsAlertActive(newAlertState);
  }


  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] bg-background p-4">
      <Alert className={cn(
          "max-w-xl mb-8 border-yellow-200 bg-yellow-50 text-yellow-800 [&>svg]:text-yellow-600",
          isAlertActive && "border-red-200 bg-red-50 text-red-800 [&>svg]:text-red-600"
        )}>
        {isAlertActive ? <BellRing className="h-4 w-4" /> : <Info className="h-4 w-4" />}
        <AlertTitle>{isAlertActive ? "Emergency Alert is Active" : "For Demonstration Purposes Only"}</AlertTitle>
        <AlertDescription>
         {isAlertActive ? "Help is on the way. Your location is being sent to authorities. Press below to cancel." : "This is a demo. Pressing the button will simulate contacting emergency services."}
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
                       <div className="flex flex-col items-center text-center">
                          <span className="font-semibold text-foreground text-sm">{placeName || "Loading place name..."}</span>
                          <span className="font-mono text-xs text-muted-foreground">{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</span>
                       </div>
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

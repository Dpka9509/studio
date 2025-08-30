
"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useToast } from "@/hooks/use-toast";

type LocationState = {
  lat: number;
  lng: number;
} | null;

type PermissionState = 'prompt' | 'granted' | 'denied';

interface LocationContextType {
  location: LocationState;
  permissionState: PermissionState;
  isLocating: boolean;
  requestPermission: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider = ({ children }: { children: ReactNode }) => {
  const [location, setLocation] = useState<LocationState>(null);
  const [permissionState, setPermissionState] = useState<PermissionState>('prompt');
  const [isLocating, setIsLocating] = useState(false);
  const { toast } = useToast();

  const handleSuccess = (position: GeolocationPosition) => {
    const { latitude, longitude } = position.coords;
    setLocation({ lat: latitude, lng: longitude });
    setPermissionState('granted');
    setIsLocating(false);
  };

  const handleError = (error: GeolocationPositionError) => {
    console.warn("Could not get location:", error.message);
    setPermissionState('denied');
    setIsLocating(false);
    
    toast({
      variant: "destructive",
      title: "Location Access Denied",
      description: "Safety features will be limited. You can grant access in your browser settings.",
    });

    setLocation(null);
  };

  const requestPermission = useCallback(() => {
    if (!("geolocation" in navigator)) {
      toast({
        variant: "destructive",
        title: "Unsupported Browser",
        description: "Geolocation is not supported by your browser.",
      });
      setPermissionState('denied');
      return;
    }
    
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  }, [toast]);
  
  useEffect(() => {
    let watchId: number | null = null;
    
    if (permissionState === 'granted') {
      setIsLocating(true);
       // Start watching position
      watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      });
    }
    
    return () => {
      // Clear watch when component unmounts or permission changes
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  // We only want to re-run this effect when permissionState changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permissionState]);

  const value = {
    location,
    permissionState,
    isLocating,
    requestPermission,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = (): LocationContextType => {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

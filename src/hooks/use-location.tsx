
"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useToast } from "@/hooks/use-toast";

type LocationState = {
  lat: number;
  lng: number;
} | null;

type PermissionState = 'prompt' | 'granted' | 'denied' | 'checking';

interface LocationContextType {
  location: LocationState;
  permissionState: PermissionState;
  isLocating: boolean;
  requestPermission: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider = ({ children }: { children: ReactNode }) => {
  const [location, setLocation] = useState<LocationState>(null);
  const [permissionState, setPermissionState] = useState<PermissionState>('checking');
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
    
    if (error.code !== error.PERMISSION_DENIED) {
      toast({
        variant: "destructive",
        title: "Location Error",
        description: "Could not retrieve your location.",
      });
    }
    
    setLocation(null);
  };
  
  const checkPermission = useCallback(async () => {
    if (!navigator.permissions) {
      setPermissionState('prompt');
      return;
    }
    
    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      setPermissionState(result.state);
    } catch (error) {
      console.error("Error checking location permission:", error);
      setPermissionState('prompt');
    }
  }, []);

  useEffect(() => {
    checkPermission();
  }, [checkPermission]);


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

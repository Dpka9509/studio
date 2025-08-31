
"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useToast } from "@/hooks/use-toast";
import { getPlaceName } from '@/ai/flows/getPlaceName';


type LocationState = {
  lat: number;
  lng: number;
} | null;

type PermissionState = 'prompt' | 'granted' | 'denied' | 'checking';

interface LocationContextType {
  location: LocationState;
  placeName: string | null;
  permissionState: PermissionState;
  isLocating: boolean;
  requestPermission: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider = ({ children }: { children: ReactNode }) => {
  const [location, setLocation] = useState<LocationState>(null);
  const [placeName, setPlaceName] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState<PermissionState>('checking');
  const [isLocating, setIsLocating] = useState(false);
  const { toast } = useToast();

  const fetchPlaceName = async (lat: number, lng: number) => {
    try {
      const result = await getPlaceName({ lat, lng });
      setPlaceName(result.placeName);
    } catch (error) {
      console.error("Error fetching place name via flow:", error);
      setPlaceName("Could not determine place name.");
    }
  };

  const handleSuccess = (position: GeolocationPosition) => {
    const { latitude, longitude } = position.coords;
    const newLocation = { lat: latitude, lng: longitude };
    
    // Only update if location has meaningfully changed
    if (location?.lat !== latitude || location?.lng !== longitude) {
        setLocation(newLocation);
        fetchPlaceName(latitude, longitude);
    }
    setPermissionState('granted');
    setIsLocating(false);
  };

  const handleError = (error: GeolocationPositionError) => {
    console.warn("Could not get location:", error.message);
    setPermissionState('denied');
    setIsLocating(false);
    setPlaceName(null);
    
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
      
      if (result.state === 'granted') {
          requestPermission();
      }

      result.onchange = () => {
        setPermissionState(result.state);
        if (result.state === 'granted') {
            requestPermission();
        }
      };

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
        timeout: 20000, // longer timeout for watch
        maximumAge: 60000, // Allow cached position up to 1 minute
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
    placeName,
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

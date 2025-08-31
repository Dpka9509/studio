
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
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
        headers: {
            'User-Agent': 'SafePassageApp/1.0 (safepassage@example.com)'
        }
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      if (data && data.display_name) {
        setPlaceName(data.display_name);
      } else {
        setPlaceName("Could not determine place name.");
      }
    } catch (error) {
      console.error("Error fetching place name:", error);
      setPlaceName("Could not determine place name.");
    }
  };

  const handleSuccess = (position: GeolocationPosition) => {
    const { latitude, longitude } = position.coords;
    const newLocation = { lat: latitude, lng: longitude };
    setLocation(newLocation);
    fetchPlaceName(latitude, longitude);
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

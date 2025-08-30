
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
  isEnabled: boolean;
  setIsEnabled: (enabled: boolean) => void;
  requestPermission: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

const useLocalStorage = (key: string, initialValue: any) => {
    const [storedValue, setStoredValue] = useState(() => {
        if (typeof window === 'undefined') {
            return initialValue;
        }
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.log(error);
            return initialValue;
        }
    });

    const setValue = (value: any) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            if (typeof window !== 'undefined') {
                window.localStorage.setItem(key, JSON.stringify(valueToStore));
            }
        } catch (error) {
            console.log(error);
        }
    };
    return [storedValue, setValue];
}


export const LocationProvider = ({ children }: { children: ReactNode }) => {
  const [location, setLocation] = useState<LocationState>(null);
  const [permissionState, setPermissionState] = useState<PermissionState>('prompt');
  const [isLocating, setIsLocating] = useState(false);
  const [isEnabled, setIsEnabled] = useLocalStorage('locationEnabled', true);
  const { toast } = useToast();
  
  const handleSuccess = (position: GeolocationPosition) => {
    const { latitude, longitude } = position.coords;
    setLocation({ lat: latitude, lng: longitude });
    setPermissionState('granted');
    setIsLocating(false);
  };

  const handleError = (error: GeolocationPositionError) => {
    console.warn("Could not get location:", error.message);
    if (error.code === error.PERMISSION_DENIED) {
      setPermissionState('denied');
      toast({
        variant: "destructive",
        title: "Location Access Denied",
        description: "Safety features will be limited. You can grant access in your browser settings.",
      });
    } else {
        toast({
            variant: "destructive",
            title: "Location Error",
            description: "Could not fetch your location.",
        });
    }
    setLocation(null);
    setIsLocating(false);
  };
  
  const requestPermission = useCallback(() => {
    if (!("geolocation" in navigator)) {
      toast({
        variant: "destructive",
        title: "Unsupported Browser",
        description: "Geolocation is not supported by your browser.",
      });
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
    const checkPermission = async () => {
        if (!("permissions" in navigator)) {
            // Assume we need to prompt if the Permissions API is not available
            setPermissionState('prompt');
            return;
        }

        const result = await navigator.permissions.query({ name: 'geolocation' });
        setPermissionState(result.state);
        result.onchange = () => {
            setPermissionState(result.state);
        }
    }
    checkPermission();
  }, []);


  useEffect(() => {
    let watchId: number | null = null;
    
    if (isEnabled && permissionState === 'granted') {
      setIsLocating(true);
      watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      });
    } else if (isEnabled && permissionState === 'prompt') {
      requestPermission();
    }
    
    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isEnabled, permissionState, requestPermission]);

  const value = {
    location,
    permissionState,
    isLocating,
    isEnabled,
    setIsEnabled,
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

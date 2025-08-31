
"use client";

import { useEffect, useRef } from 'react';
import { useLocation } from './use-location';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { createInactivityAlert } from '@/ai/flows/createInactivityAlert';
import { useToast } from './use-toast';

const INACTIVITY_LIMIT = 45 * 60 * 1000; // 45 minutes in milliseconds

/**
 * A hook to monitor device motion and trigger a callback after a period of inactivity.
 * @param onInactivity - The callback function to execute when inactivity is detected.
 */
export function useInactivityWatcher(onInactivity: () => void) {
  const lastMotionTime = useRef<number>(Date.now());
  const inactivityTimeout = useRef<NodeJS.Timeout | null>(null);
  const [user] = useAuthState(auth);
  const { placeName } = useLocation();
  const router = useRouter();
  const { toast } = useToast();

  const handleInactivity = async () => {
    if (!user) {
        console.log("Inactivity detected, but no user is logged in.");
        return;
    }
    
    console.warn(`No activity detected for ${INACTIVITY_LIMIT / 60000} minutes.`);

    try {
        // Step 1: Create a backend alert
        const result = await createInactivityAlert({
            uid: user.uid,
            userName: user.displayName || "Unknown User",
            placeName: placeName || "Unknown Location",
        });

        if (!result.success) {
            throw new Error(result.message || "Failed to create inactivity alert.");
        }

        toast({
            title: "Safety Check Initiated",
            description: "An alert has been sent to administrators.",
        });

        // Step 2: Trigger the frontend action (e.g., navigate to safety check page)
        onInactivity();

    } catch (error: any) {
        console.error("Failed to handle inactivity process:", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not initiate the safety check process.",
        });
    }
  };


  useEffect(() => {
    // Ensure this only runs on the client-side
    if (typeof window === 'undefined' || typeof DeviceMotionEvent === 'undefined') {
      return;
    }

    const scheduleInactivityCheck = () => {
      if (inactivityTimeout.current) {
        clearTimeout(inactivityTimeout.current);
      }
      inactivityTimeout.current = setTimeout(() => {
        const now = Date.now();
        if (now - lastMotionTime.current >= INACTIVITY_LIMIT) {
          handleInactivity();
        } else {
          // Reschedule if woken up but limit not yet reached
          scheduleInactivityCheck();
        }
      }, INACTIVITY_LIMIT);
    };

    const handleMotion = () => {
      lastMotionTime.current = Date.now();
    };

    const startWatcher = () => {
      window.addEventListener('devicemotion', handleMotion);
      // Start the first inactivity check
      scheduleInactivityCheck();
    };

    // For iOS 13+, we must explicitly request permission
    // @ts-ignore - requestPermission is not on the standard type
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      // @ts-ignore
      DeviceMotionEvent.requestPermission()
        .then((state: 'granted' | 'denied') => {
          if (state === 'granted') {
            startWatcher();
          } else {
            console.warn('Permission for DeviceMotionEvent was denied.');
          }
        })
        .catch(console.error);
    } else {
      // For other browsers that don't require explicit permission
      startWatcher();
    }

    // Cleanup function to remove event listener and clear timeout
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
      if (inactivityTimeout.current) {
        clearTimeout(inactivityTimeout.current);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, placeName]);
}

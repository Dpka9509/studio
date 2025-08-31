
"use client";

import { useEffect, useRef } from 'react';

const INACTIVITY_LIMIT = 45 * 60 * 1000; // 45 minutes in milliseconds

/**
 * A hook to monitor device motion and trigger a callback after a period of inactivity.
 * @param onInactivity - The callback function to execute when inactivity is detected.
 */
export function useInactivityWatcher(onInactivity: () => void) {
  const lastMotionTime = useRef<number>(Date.now());
  const inactivityTimeout = useRef<NodeJS.Timeout | null>(null);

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
          console.warn(`No activity detected for ${INACTIVITY_LIMIT / 60000} minutes.`);
          onInactivity();
        }
      }, INACTIVITY_LIMIT);
    };

    const handleMotion = () => {
      lastMotionTime.current = Date.now();
      // Reset the timer whenever motion is detected
      scheduleInactivityCheck();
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
  }, [onInactivity]);
}

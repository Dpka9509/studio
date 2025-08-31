
"use client";

import { useState, useEffect, useRef } from 'react';
import { collection, getDocs, addDoc, serverTimestamp, GeoPoint } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { useLocation } from './use-location';
import { useAuthState } from 'react-firebase-hooks/auth';
import { polygon } from '@turf/helpers';
import { point as turfPoint } from '@turf/helpers';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';


export type RiskZone = {
  id: string;
  name: string;
  riskLevel: 'low' | 'moderate' | 'high';
  geofence: GeoPoint[];
};

export const useRiskZone = () => {
  const { location } = useLocation();
  const [user] = useAuthState(auth);
  const [riskZones, setRiskZones] = useState<RiskZone[]>([]);
  const [currentZone, setCurrentZone] = useState<RiskZone | null>(null);
  const [zoneVisitId, setZoneVisitId] = useState<string | null>(null);
  const lastCheckedZoneId = useRef<string | null>(null);

  // Fetch risk zones from Firestore on component mount
  useEffect(() => {
    const fetchRiskZones = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'risk_zones'));
        const zones = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as RiskZone[];
        setRiskZones(zones);
      } catch (error) {
        console.error("Error fetching risk zones: ", error);
      }
    };
    fetchRiskZones();
  }, []);

  // Check user's location against risk zones whenever it updates
  useEffect(() => {
    if (!location || riskZones.length === 0) {
        // If there's no location or no zones, reset the current zone
        if (currentZone) {
            setCurrentZone(null);
            setZoneVisitId(null);
        }
        return;
    }

    const userPoint = turfPoint([location.lng, location.lat]);
    let foundZone: RiskZone | null = null;

    for (const zone of riskZones) {
      if (zone.geofence && zone.geofence.length > 2) {
        const polygonCoords = zone.geofence.map(gp => [gp.longitude, gp.latitude]);
        // Close the polygon loop for turf.js
        polygonCoords.push(polygonCoords[0]);
        const zonePolygon = polygon([polygonCoords]);
        
        if (booleanPointInPolygon(userPoint, zonePolygon)) {
          foundZone = zone;
          break;
        }
      }
    }

    // User is not in any defined zone
    if (!foundZone) {
        if (lastCheckedZoneId.current !== null) {
            setCurrentZone(null);
            setZoneVisitId(null);
            lastCheckedZoneId.current = null;
        }
        return;
    }

    // User entered a new zone, trigger notification and log it
    if (foundZone && foundZone.id !== lastCheckedZoneId.current) {
        setCurrentZone(foundZone);
        lastCheckedZoneId.current = foundZone.id;

        // Log the zone visit to Firestore
        if (user) {
            addDoc(collection(db, 'zone_visit_logs'), {
                userId: user.uid,
                zoneId: foundZone.id,
                zoneName: foundZone.name,
                riskLevel: foundZone.riskLevel,
                enteredAt: serverTimestamp(),
                location: new GeoPoint(location.lat, location.lng),
            }).then(docRef => {
                setZoneVisitId(docRef.id);
            }).catch(error => {
                console.error("Error logging zone visit: ", error);
            });
        } else {
             // Generate a temporary client-side ID for the notification if user is not logged in
            setZoneVisitId(Date.now().toString());
        }
    }

  }, [location, riskZones, user, currentZone]);

  return { currentZone, zoneVisitId };
};

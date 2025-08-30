
"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MapPin } from "lucide-react";

interface LocationPermissionDialogProps {
    isOpen: boolean;
    onAllow: () => void;
}

export default function LocationPermissionDialog({ isOpen, onAllow }: LocationPermissionDialogProps) {
  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <MapPin className="w-8 h-8 text-primary" />
            </div>
          </div>
          <AlertDialogTitle className="text-center">Enable Location Services</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            To provide real-time safety alerts and emergency services, this app needs access to your device's location. Your location data will only be used to enhance your safety.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={onAllow} className="w-full">
            Allow Access
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

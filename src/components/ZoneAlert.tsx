
"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, AlertTriangle, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { type RiskZone } from "@/hooks/use-risk-zone";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

type ZoneAlertProps = {
  zone: RiskZone | null;
};

const zoneConfig = {
  low: {
    title: "Low Risk Zone",
    message: "You are in a Low Risk Zone. This area is generally safe.",
    Icon: CheckCircle2,
    className: "bg-green-100 border-green-500 text-green-800 dark:bg-green-900/30 dark:border-green-500/50 dark:text-green-300",
    iconClassName: "text-green-600 dark:text-green-400"
  },
  moderate: {
    title: "Moderate Risk Zone",
    message: "You are now in a Moderate Risk Zone. Please stay alert.",
    Icon: AlertTriangle,
    className: "bg-yellow-100 border-yellow-500 text-yellow-800 dark:bg-yellow-900/30 dark:border-yellow-500/50 dark:text-yellow-300",
    iconClassName: "text-yellow-600 dark:text-yellow-400"
  },
  high: {
    title: "High Crime Zone",
    message: "Warning! You have entered a High Crime Zone. Be cautious.",
    Icon: ShieldAlert,
    className: "bg-red-100 border-red-500 text-red-800 dark:bg-red-900/30 dark:border-red-500/50 dark:text-red-300",
    iconClassName: "text-red-600 dark:text-red-400 animate-pulse"
  },
};

export default function ZoneAlert({ zone }: ZoneAlertProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (zone) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 8000); // Hide after 8 seconds

      return () => clearTimeout(timer);
    } else {
        setIsVisible(false);
    }
  }, [zone]);

  if (!zone || !isVisible) {
    return null;
  }

  const config = zoneConfig[zone.riskLevel];
  const { Icon } = config;

  return (
    <div className="fixed bottom-5 right-5 z-50">
        <Card className={cn("shadow-2xl transition-all duration-500 animate-in fade-in-50 slide-in-from-bottom-10", config.className, !isVisible && "animate-out fade-out-0 slide-out-to-bottom-10")}>
            <CardContent className="p-4 flex items-start gap-4">
                <Icon className={cn("w-6 h-6 mt-1 flex-shrink-0", config.iconClassName)} />
                <div className="flex-grow">
                    <h4 className="font-bold text-base">{config.title}</h4>
                    <p className="text-sm">{config.message}</p>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}

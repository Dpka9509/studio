
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function EmergencyPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] bg-background p-4">
       <div className="relative flex items-center justify-center">
            <Button
            variant="destructive"
            className="relative w-64 h-64 rounded-full shadow-2xl bg-red-600 hover:bg-red-700 text-white text-4xl font-bold
                       animate-pulse-strong"
            >
            <div className="absolute inset-0 rounded-full bg-red-600/50 animate-ping-slow"></div>
            PANIC
          </Button>
        </div>
        <p className="text-center text-muted-foreground mt-12">
            Press in case of emergency.
        </p>

      <style jsx>{`
        @keyframes pulse-strong {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 20px 30px rgba(220, 38, 38, 0);
          }
        }
        .animate-pulse-strong {
          animation: pulse-strong 2s infinite;
        }

         @keyframes ping-slow {
          75%, 100% {
            transform: scale(1.8);
            opacity: 0;
          }
        }
        .animate-ping-slow {
          animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}

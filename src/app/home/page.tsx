
"use client";

import { useState } from "react";
import { Play, ShieldAlert, MapPin, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAssistant } from "./layout";
import { FcAssistant } from "react-icons/fc";
import { TbMessageReportFilled } from "react-icons/tb";
import { MdEmergencyShare } from "react-icons/md";
import { IoCallSharp } from "react-icons/io5";
import { FaPause } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useLocation } from "@/hooks/use-location";

export default function HomePage() {
  const router = useRouter();
  const { setIsAssistantOpen } = useAssistant();
  const { toast } = useToast();
  const [isActivated, setIsActivated] = useState(false);
  const { location, placeName, isLocating } = useLocation();

  const handleActivateClick = () => {
    const newState = !isActivated;
    setIsActivated(newState);
    if (newState) {
        // toast is now handled by the alert
    } else {
      toast({
        title: "Safety Mode Deactivated",
        description: "Active monitoring has been turned off.",
      });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] bg-background p-4">
       {isActivated && (
        <Alert variant="destructive" className="mb-8 max-w-xl animate-in fade-in-50">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Safety Mode Activated</AlertTitle>
          <AlertDescription>
            Live location access is now active to ensure your safety.
          </AlertDescription>
        </Alert>
      )}

      <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary-foreground to-secondary-foreground text-transparent bg-clip-text">Your Priority, Our Safety</h1>
          <p className="text-muted-foreground mt-3 max-w-md mx-auto">Select an option below to get started on your journey to safety.</p>
      </div>

       <Card className="w-full max-w-lg mb-8 text-center">
        <CardHeader>
            <CardTitle className="text-xl">Your Current Location</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex items-center justify-center space-x-2 bg-muted p-3 rounded-lg">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                {isLocating && !location ? (
                    <div className="flex items-center text-muted-foreground">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        <span>Fetching location...</span>
                    </div>
                ) : location ? (
                     <div className="flex flex-col items-center text-center">
                        <span className="font-semibold text-foreground text-sm">{placeName || "Loading place name..."}</span>
                        <span className="font-mono text-xs text-muted-foreground">{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</span>
                     </div>
                ) : (
                    <span className="text-muted-foreground">Location not available.</span>
                )}
            </div>
        </CardContent>
      </Card>


      <div className="home-container mb-8">
        
        {/* Top Button: Report */}
        <button 
            className="btn top"
            onClick={() => router.push('/add-experience')}
            aria-label="Report an experience"
        >
            <div className="flex flex-col items-center justify-center">
                <TbMessageReportFilled className="h-8 w-8" />
                <span>Report</span>
            </div>
        </button>

        {/* Left Button: Microphone */}
        <button 
            className="btn left"
            aria-label="Use voice assistant"
            onClick={() => setIsAssistantOpen(true)}
        >
             <div className="flex flex-col items-center justify-center">
                <FcAssistant className="h-8 w-8" />
                <span>Assistant</span>
            </div>
        </button>

        {/* Center Button: Active */}
        <button
            className={cn("btn center", isActivated && "activated")}
            aria-label="Activate safety mode"
            onClick={handleActivateClick}
         >
            <div className="flex flex-col items-center justify-center">
                {isActivated ? <FaPause className="w-8 h-8 mb-1" /> : <Play className="w-10 h-10 mb-1" />}
                <span className={cn("tracking-wider", isActivated ? "text-base mt-1" : "text-lg")}>
                    {isActivated ? "ACTIVATED" : "ACTIVE"}
                </span>
            </div>
         </button>

        {/* Right Button: Calling */}
        <button 
            className="btn right"
            onClick={() => window.location.href = 'tel:7906633967'}
            aria-label="Make an emergency call"
        >
            <div className="flex flex-col items-center justify-center">
                <IoCallSharp className="h-8 w-8" />
                <span>Call</span>
            </div>
        </button>

        {/* Bottom Button: Panic */}
        <button 
            className="btn bottom"
            onClick={() => router.push('/emergency')}
            aria-label="Activate panic button"
        >
            <div className="flex flex-col items-center justify-center">
                <MdEmergencyShare className="h-8 w-8" />
                <span>Panic</span>
            </div>
        </button>
      </div>
      <style jsx>{`
        .home-container {
          position: relative;
          width: 300px;
          height: 300px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn {
          position: absolute;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: none;
          color: white;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 15px rgba(0,0,0,0.2), 0 0 1px rgba(0,0,0,0.1);
          transition: transform 0.3s ease, box-shadow 0.3s ease, background 0.3s ease;
        }

        .btn:hover {
          transform: scale(1.1);
          box-shadow: 0 8px 25px rgba(0,0,0,0.3);
        }

        .btn > div > span {
            margin-top: 4px;
            font-weight: 500;
        }

        /* Center Button (Bigger + Highlighted) */
        .center {
          width: 120px;
          height: 120px;
          background: linear-gradient(145deg, #ff6b3d, #ff3d2e);
          font-size: 16px;
          font-weight: bold;
          box-shadow: 0 6px 20px rgba(255, 61, 46, 0.4);
          animation: pulse-center 2s infinite;
        }
        
        .center.activated {
          background: linear-gradient(145deg, #4caf50, #2e7d32); /* Green gradient */
          animation: none;
          box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
        }
        
        .center:hover {
           animation-play-state: paused;
        }

        /* Surrounding Buttons */
        .top {
          top: 0px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #2196f3; /* blue */
        }

        .bottom {
          bottom: 0px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #f44336; /* red */
        }

        .left {
          left: 0px;
          top: 50%;
          transform: translateY(-50%);
          background-color: #16a085; /* teal */
        }

        .right {
          right: 0px;
          top: 50%;
          transform: translateY(-50%);
          background-color: #9c27b0; /* purple */
        }
        
        @keyframes pulse-center {
            0% {
                transform: scale(1);
                box-shadow: 0 6px 20px rgba(255, 61, 46, 0.4);
            }
            50% {
                transform: scale(1.05);
                box-shadow: 0 10px 30px rgba(255, 61, 46, 0.6);
            }
            100% {
                transform: scale(1);
                box-shadow: 0 6px 20px rgba(255, 61, 46, 0.4);
            }
        }
      `}</style>
    </div>
  );

    




}

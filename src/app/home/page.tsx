
"use client";

import { FileText, LifeBuoy, Shield, AlertTriangle, MapPin, Loader2, Link2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useLocation } from "@/hooks/use-location";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


export default function HomePage() {
  const router = useRouter();
  
  return (
    <div className="container max-w-4xl py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
          Welcome, stay safe!
        </h1>
        <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mt-4">
          Your personal safety companion.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <LocationCard />
        <ActionCard
          icon={FileText}
          title="Report Incident"
          description="File a detailed report for any incident you encounter."
          onClick={() => router.push('/report')}
        />
        <ActionCard
          icon={LifeBuoy}
          title="Safety Tips"
          description="Browse essential tips to stay safe during your travels."
          onClick={() => router.push('/safety-tips')}
        />
        <ActionCard
          icon={AlertTriangle}
          title="Risk Zones"
          description="View local risk zones and manage notifications."
          onClick={() => router.push('/risk-zones')}
        />
      </div>

       <div className="mt-16 text-center">
            <Link href="/emergency">
                <Button
                variant="destructive"
                className="w-56 h-56 rounded-full shadow-2xl bg-red-600 hover:bg-red-700 text-white text-4xl font-bold
                            border-8 border-white/50
                            animate-pulse"
                >
                PANIC
                </Button>
            </Link>
            <p className="mt-6 text-muted-foreground font-semibold">In case of emergency, press the button.</p>
        </div>

       <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 20px 30px rgba(220, 38, 38, 0);
          }
        }
        .animate-pulse {
          animation: pulse 2s infinite;
        }
      `}</style>
    </div>
  );
}

function ActionCard({ icon: Icon, title, description, onClick }: { icon: React.ElementType, title: string, description: string, onClick?: () => void }) {
  return (
    <Card className="text-center card-hover cursor-pointer" onClick={onClick}>
      <CardHeader>
        <div className="mx-auto bg-secondary rounded-full p-4 w-fit mb-4">
            <Icon className="h-10 w-10 text-secondary-foreground" />
        </div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function LocationCard() {
    const { location, permissionState, isLocating, requestPermission } = useLocation();

    if (!location && permissionState !== 'granted') {
        return (
            <Card className="md:col-span-2 bg-secondary border-primary/50">
                <CardHeader>
                    <CardTitle>Enable Location Services</CardTitle>
                </CardHeader>
                <CardContent>
                    <Alert className="border-primary/20">
                        <AlertTitle className="font-semibold">Action Required</AlertTitle>
                        <AlertDescription>
                            Your safety features are disabled. Please grant location access to enable risk zone alerts and emergency services.
                        </AlertDescription>
                    </Alert>
                    <Button onClick={requestPermission} className="mt-4 w-full">Enable Location</Button>
                    <p className="text-xs text-center mt-2 text-muted-foreground">We need your location to keep you safe.</p>
                </CardContent>
            </Card>
        )
    }

    return (
         <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle>Your Location</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center space-x-2 bg-muted p-3 rounded-lg">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  {isLocating ? (
                      <div className="flex items-center text-muted-foreground">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          <span>Fetching location...</span>
                      </div>
                  ) : location ? (
                       <span className="font-mono text-foreground">{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</span>
                  ) : (
                      <span className="text-red-500">Location not available. Please enable it in settings.</span>
                  )}
              </div>
               <p className="text-xs text-center mt-3 text-muted-foreground">
                    Location tracking is active. You can manage this in your <Link href="/profile" className="underline">profile settings</Link>.
               </p>
            </CardContent>
        </Card>
    )
}

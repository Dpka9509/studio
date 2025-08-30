
"use client";

import { FileText, LifeBuoy, Shield, MapPin, Hospital, Building, Bell } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  const router = useRouter();

  const recentAlerts = [
    { type: "High Traffic", location: "Downtown Square", time: "5m ago", level: "warning" },
    { type: "Protest Nearby", location: "City Hall", time: "30m ago", level: "destructive" },
    { type: "Road Closure", location: "Main St Bridge", time: "1h ago", level: "default" },
  ];

  const safeSpots = [
      { name: "City Hospital", distance: "0.5 miles", icon: Hospital, type: "Hospital" },
      { name: "Central Police Station", distance: "0.8 miles", icon: Shield, type: "Police" },
      { name: "Main Library", distance: "1.2 miles", icon: Building, type: "Public" },
  ]

  return (
    <div className="container max-w-4xl py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
          Welcome, stay safe!
        </h1>
        <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mt-4">
          Your personal safety dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1 flex flex-col gap-6">
           <ActionCard
              icon={FileText}
              title="Report Incident"
              description="File a report for an incident."
              onClick={() => router.push('/report')}
            />
            <ActionCard
              icon={LifeBuoy}
              title="Safety Tips"
              description="Tips to stay safe on your travels."
              onClick={() => router.push('/safety-tips')}
            />
        </div>
        
        {/* Panic Button */}
        <div className="lg:col-span-2">
            <Card className="w-full h-full shadow-lg bg-gradient-to-br from-red-500 to-red-700 text-destructive-foreground rounded-2xl">
                <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full">
                <Link href="/emergency">
                    <Button
                    variant="destructive"
                    className="relative w-40 h-40 rounded-full shadow-2xl bg-red-600 hover:bg-red-500 text-white text-3xl font-bold
                                border-8 border-white/50
                                animate-pulse-strong"
                    >
                    <div className="absolute inset-0 rounded-full bg-red-600/50 animate-ping-slow"></div>
                    PANIC
                    </Button>
                </Link>
                <p className="mt-4 font-semibold">In case of emergency, press the button.</p>
                </CardContent>
            </Card>
        </div>

        {/* Recent Alerts */}
        <div className="lg:col-span-2">
            <Card className="h-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Bell /> Recent Alerts</CardTitle>
                    <CardDescription>Stay informed about your surroundings.</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className="space-y-4">
                        {recentAlerts.map((alert, index) => (
                            <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                                <div>
                                    <p className="font-semibold">{alert.type}</p>
                                    <p className="text-sm text-muted-foreground">{alert.location}</p>
                                </div>
                                <Badge variant={alert.level as any} className="text-xs">{alert.time}</Badge>
                            </div>
                        ))}
                   </div>
                </CardContent>
            </Card>
        </div>

        {/* Nearest Safe Spots */}
        <div className="lg:col-span-1">
             <Card className="h-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Shield /> Nearest Safe Spots</CardTitle>
                    <CardDescription>Find a safe location near you.</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className="space-y-4">
                       {safeSpots.map((spot, index) => (
                            <div key={index} className="flex items-center gap-4 p-2 rounded-lg bg-muted/50">
                               <spot.icon className="h-6 w-6 text-muted-foreground flex-shrink-0" />
                                <div>
                                    <p className="font-semibold">{spot.name}</p>
                                    <p className="text-sm text-muted-foreground">{spot.distance}</p>
                                </div>
                            </div>
                       ))}
                   </div>
                </CardContent>
            </Card>
        </div>
      </div>


       <style jsx>{`
        @keyframes pulse-strong {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.4);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 20px 30px rgba(255, 255, 255, 0);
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
          animation: ping-slow 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}

function ActionCard({ icon: Icon, title, description, onClick }: { icon: React.ElementType, title: string, description: string, onClick?: () => void }) {
  return (
    <Card className="text-center card-hover cursor-pointer h-full" onClick={onClick}>
      <CardHeader>
        <div className="mx-auto bg-secondary rounded-full p-3 w-fit mb-2">
            <Icon className="h-8 w-8 text-secondary-foreground" />
        </div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">{description}</p>
      </CardContent>
    </Card>
  );
}

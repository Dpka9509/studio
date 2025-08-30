
"use client";

import { FileText, LifeBuoy, Shield, AlertTriangle, MapPin, Loader2, Link2, PlusCircle, Phone } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useLocation } from "@/hooks/use-location";
import LocationPermissionDialog from "@/components/LocationPermissionDialog";


export default function HomePage() {
  const router = useRouter();
  const { permissionState, requestPermission } = useLocation();
  
  return (
    <div className="container max-w-4xl py-12">
      <LocationPermissionDialog 
        isOpen={permissionState === 'prompt'} 
        onAllow={requestPermission} 
      />
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
          Welcome, stay safe!
        </h1>
        <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mt-4">
          Your personal safety companion.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <ActionCard
          icon={AlertTriangle}
          title="Risk Zones"
          description="View local risk zones and manage notifications."
          onClick={() => router.push('/risk-zones')}
        />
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
          icon={PlusCircle}
          title="Add Your Experience"
          description="Share a safety tip or experience with the community."
          onClick={() => router.push('/add-experience')}
        />
      </div>

    </div>
  );
}

function ActionCard({ icon: Icon, title, description, onClick }: { icon: React.ElementType, title: string, description: string, onClick?: () => void }) {
  return (
    <Card className="text-center card-hover cursor-pointer bg-card" onClick={onClick}>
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

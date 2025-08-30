
"use client";

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Users, ShieldAlert, ShieldCheck, FileText } from "lucide-react";
import dynamic from 'next/dynamic';
import { useMemo } from 'react';

// Dynamically import the map component to prevent SSR issues with Leaflet
const IncidentMap = dynamic(() => import('@/components/maps/IncidentMap'), { 
    ssr: false,
    loading: () => <p className="text-muted-foreground">Loading map...</p> 
});

export default function AdminDashboardPage() {

  const Map = useMemo(() => <IncidentMap />, []);

  return (
    <div className="flex flex-col gap-6">
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Incidents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,254</div>
            <p className="text-xs text-muted-foreground">+15 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Incidents</CardTitle>
            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">12</div>
            <p className="text-xs text-muted-foreground">2 urgent alerts need attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved Today</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">42</div>
            <p className="text-xs text-muted-foreground">+5 since yesterday</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">573</div>
            <p className="text-xs text-muted-foreground">+2.01% from last month</p>
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-6 md:grid-cols-2">
           <Card className="flex flex-col">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>A log of recent admin and user activities.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex items-center justify-center">
                 <p className="text-muted-foreground">Activity feed coming soon...</p>
              </CardContent>
            </Card>
            <Card className="flex flex-col">
              <CardHeader>
                  <CardTitle>Real-Time Incident Map – India</CardTitle>
                  <CardDescription>Live view of high-risk, moderate-risk, and safe zones.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 p-0">
                  {Map}
              </CardContent>
            </Card>
       </div>
    </div>
  );
}

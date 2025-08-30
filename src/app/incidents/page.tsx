
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const incidents = [
  {
    id: "INC-001",
    title: "Suspicious individual near ATM",
    location: "Main Street & 2nd Ave",
    timestamp: "2024-07-29 10:15 PM",
    status: "Under Review",
    severity: "Medium",
  },
  {
    id: "INC-002",
    title: "Attempted pickpocketing on bus",
    location: "Bus Route 5, Downtown",
    timestamp: "2024-07-29 08:30 PM",
    status: "Resolved",
    severity: "Low",
  },
  {
    id: "INC-003",
    title: "Aggressive panhandling",
    location: "City Park Entrance",
    timestamp: "2024-07-28 05:00 PM",
    status: "Closed",
    severity: "Low",
  },
  {
    id: "INC-004",
    title: "Streetlight outage in dark alley",
    location: "Behind Grand Hotel",
    timestamp: "2024-07-28 11:00 PM",
    status: "Reported",
    severity: "High",
  },
   {
    id: "INC-005",
    title: "Unattended luggage at train station",
    location: "Central Station, Platform 3",
    timestamp: "2024-07-27 01:20 PM",
    status: "Resolved",
    severity: "Medium",
  },
];

const getSeverityStyles = (severity: string): { variant: "destructive" | "outline" | "secondary", className: string } => {
    switch (severity.toLowerCase()) {
        case 'high':
            return { variant: "destructive", className: "" };
        case 'medium':
            return { variant: "secondary", className: "bg-yellow-500/80 text-secondary-foreground hover:bg-yellow-500/90" };
        case 'low':
            return { variant: "secondary", className: "bg-green-500/80 text-secondary-foreground hover:bg-green-500/90"};
        default:
            return { variant: "secondary", className: "" };
    }
}

export default function IncidentsPage() {
  return (
    <div className="container max-w-4xl py-8">
      <div className="flex items-center gap-4 mb-8">
          <TriangleAlert className="h-8 w-8"/>
          <h1 className="text-3xl font-bold">Incidents</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Incidents</CardTitle>
          <CardDescription>
            A log of recently reported safety incidents in the area.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incidents.map((incident) => {
                const severityStyles = getSeverityStyles(incident.severity);
                return (
                  <TableRow key={incident.id}>
                    <TableCell className="font-mono">{incident.id}</TableCell>
                    <TableCell className="font-medium">{incident.title}</TableCell>
                    <TableCell>{incident.timestamp}</TableCell>
                    <TableCell>
                        <Badge variant={severityStyles.variant} className={cn(severityStyles.className)}>{incident.severity}</Badge>
                    </TableCell>
                    <TableCell>{incident.status}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

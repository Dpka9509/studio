
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TriangleAlert, Star, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { format } from 'date-fns';

interface Experience {
  id: string;
  title: string;
  description: string;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
  rating: number;
  status?: string;
  authorName: string;
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const incidentsCollection = collection(db, "experiences");
    const q = query(incidentsCollection, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const incidentsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Experience));
      setIncidents(incidentsList);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching incidents:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatDate = (timestamp: Experience["createdAt"]) => {
      if (!timestamp) return "N/A";
      const date = new Date(timestamp.seconds * 1000);
      return format(date, "PPP p");
  }

  const getRatingSeverity = (rating: number): "high" | "medium" | "low" => {
    if (rating <= 2) return "high";
    if (rating === 3) return "medium";
    return "low";
  }

  const getSeverityStyles = (severity: "high" | "medium" | "low"): { variant: "destructive" | "outline" | "secondary", className: string } => {
      switch (severity) {
          case 'high':
              return { variant: "destructive", className: "" };
          case 'medium':
              return { variant: "secondary", className: "bg-yellow-500/80 text-secondary-foreground hover:bg-yellow-500/90" };
          case 'low':
              return { variant: "secondary", className: "bg-green-600/80 text-white hover:bg-green-600/90"};
          default:
              return { variant: "secondary", className: "" };
      }
  }

  return (
    <div className="container max-w-4xl py-8">
      <div className="flex items-center gap-4 mb-8">
          <TriangleAlert className="h-8 w-8"/>
          <h1 className="text-3xl font-bold">Incidents</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Community Incident Feed</CardTitle>
          <CardDescription>
            A real-time log of all reported safety incidents from the community.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Reported By</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incidents.map((incident) => {
                  const severity = getRatingSeverity(incident.rating);
                  const severityStyles = getSeverityStyles(severity);
                  return (
                    <TableRow key={incident.id}>
                      <TableCell className="font-medium">{incident.title}</TableCell>
                       <TableCell>{incident.authorName}</TableCell>
                      <TableCell>{formatDate(incident.createdAt)}</TableCell>
                      <TableCell>
                          <Badge variant={severityStyles.variant} className={cn(severityStyles.className, "capitalize")}>
                            <Star className="w-3 h-3 mr-1.5" />
                            {severity} ({incident.rating})
                          </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={incident.status === 'resolved' ? 'secondary' : 'default'}>
                           {incident.status || 'New'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

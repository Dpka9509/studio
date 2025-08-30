
"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, Star } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Experience {
  id: string;
  authorName: string;
  authorAvatar?: string;
  title: string;
  description: string;
  rating: number;
  createdAt?: {
    seconds: number;
    nanoseconds: number;
  };
  status?: 'new' | 'reviewed' | 'resolved'; // Example statuses
}

export default function IncidentManagementPage() {
  const [incidents, setIncidents] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const incidentsCollection = collection(db, "experiences");
        const q = query(incidentsCollection, orderBy("createdAt", "desc"));
        const incidentSnapshot = await getDocs(q);
        const incidentsList = incidentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Experience));
        setIncidents(incidentsList);
      } catch (error) {
        console.error("Error fetching incidents:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchIncidents();
  }, []);
  
  const formatDate = (timestamp: Experience["createdAt"]) => {
      if (!timestamp) return "N/A";
      const date = new Date(timestamp.seconds * 1000);
      return format(date, "PPP p");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Incident Management</CardTitle>
        <CardDescription>Review and manage user-submitted incidents and experiences.</CardDescription>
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
                <TableHead>Author</TableHead>
                <TableHead>Title & Description</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Date Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incidents.map((incident) => (
                <TableRow key={incident.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={incident.authorAvatar} alt={incident.authorName} />
                        <AvatarFallback>{incident.authorName?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{incident.authorName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold">{incident.title}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-xs">{incident.description}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      {incident.rating} <Star className="w-4 h-4 ml-1 text-yellow-400 fill-yellow-400" />
                    </div>
                  </TableCell>
                  <TableCell>{formatDate(incident.createdAt)}</TableCell>
                  <TableCell>
                    <Badge variant={incident.status === 'resolved' ? 'secondary' : 'default'}>
                      {incident.status || 'New'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm">Details</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

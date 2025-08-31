
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Clock, Loader2, FileText } from "lucide-react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { format } from "date-fns";

interface Experience {
  id: string;
  title: string;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
  rating: number;
  status?: string; // e.g., 'Under Review', 'Resolved'
}

const getStatusBadge = (status?: string) => {
  switch (status?.toLowerCase()) {
    case 'resolved':
      return <Badge variant="secondary" className="bg-green-600 text-white hover:bg-green-700">{status}</Badge>;
    case 'under review':
      return <Badge variant="secondary" className="bg-yellow-500 text-secondary-foreground hover:bg-yellow-600">{status}</Badge>;
    case 'acknowledged':
      return <Badge variant="outline">{status}</Badge>;
    case 'closed':
        return <Badge variant="secondary">{status}</Badge>;
    default:
      return <Badge variant="default">{status || 'Submitted'}</Badge>;
  }
};


export default function HistoryPage() {
  const [user, authLoading] = useAuthState(auth);
  const [reports, setReports] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        if(!authLoading) setIsLoading(false);
        return;
    }

    const reportsCollection = collection(db, "experiences");
    const q = query(
        reportsCollection, 
        where("authorId", "==", user.uid), 
        orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const userReports = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Experience));
      setReports(userReports);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching user reports:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();

  }, [user, authLoading]);

  const formatDate = (timestamp: Experience["createdAt"]) => {
      if (!timestamp) return "N/A";
      const date = new Date(timestamp.seconds * 1000);
      return format(date, "PPP");
  }

  return (
    <div className="container max-w-4xl py-8">
      <div className="flex items-center gap-4 mb-8">
          <Clock className="h-8 w-8"/>
          <h1 className="text-3xl font-bold">Your Report History</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Past Complaints</CardTitle>
          <CardDescription>
            Here is a list of all the reports you have submitted in the past.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                 <FileText className="h-12 w-12 mb-4" />
                 <p className="text-lg font-medium">No Reports Found</p>
                 <p>You haven't submitted any reports yet.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.title}</TableCell>
                      <TableCell>{formatDate(report.createdAt)}</TableCell>
                      <TableCell>{report.rating} ★</TableCell>
                      <TableCell>{getStatusBadge(report.status)}</TableCell>
                    </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

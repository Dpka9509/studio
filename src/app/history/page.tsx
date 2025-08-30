
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const pastComplaints = [
  {
    id: "REP-012",
    type: "Safety Incident",
    description: "Broken street light on Elm St.",
    date: "2024-07-15",
    status: "Resolved",
  },
  {
    id: "REP-011",
    type: "App Bug",
    description: "Map does not load on Firefox.",
    date: "2024-07-10",
    status: "Closed",
  },
  {
    id: "REP-010",
    type: "Suggestion / Feedback",
    description: "It would be great to have a dark mode.",
    date: "2024-07-05",
    status: "Acknowledged",
  },
  {
    id: "REP-009",
    type: "Fraud or Scam",
    description: "A person offering fake tour tickets near the museum.",
    date: "2024-06-28",
    status: "Resolved",
  },
   {
    id: "REP-008",
    type: "Safety Incident",
    description: "Aggressive panhandling at the main square.",
    date: "2024-06-22",
    status: "Under Review",
  },
];

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'resolved':
      return <Badge variant="secondary" className="bg-green-600 text-white hover:bg-green-700">{status}</Badge>;
    case 'under review':
      return <Badge variant="secondary" className="bg-yellow-500 text-secondary-foreground hover:bg-yellow-600">{status}</Badge>;
    case 'acknowledged':
      return <Badge variant="outline">{status}</Badge>;
    case 'closed':
        return <Badge variant="secondary">{status}</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};


export default function HistoryPage() {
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pastComplaints.map((complaint) => (
                  <TableRow key={complaint.id}>
                    <TableCell className="font-mono">{complaint.id}</TableCell>
                    <TableCell className="font-medium">{complaint.type}</TableCell>
                    <TableCell>{complaint.date}</TableCell>
                    <TableCell>{getStatusBadge(complaint.status)}</TableCell>
                  </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

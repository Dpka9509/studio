
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

type ReportStatus = "New" | "In Progress" | "Resolved" | "Closed" | "Open";

const statusColors: Record<ReportStatus, "destructive" | "secondary" | "default" | "outline"> = {
    "New": "destructive",
    "In Progress": "secondary",
    "Resolved": "default",
    "Closed": "outline",
    "Open": "destructive"
};

const initialUserReports = [
  {
    id: "REP-012",
    user: {
      name: "Carlos Garcia",
      email: "carlos.g@example.com",
    },
    type: "Safety Incident",
    description: "Broken street light on Elm St, causing a dark and unsafe area.",
    date: "2024-07-15",
    status: "New",
  },
  {
    id: "REP-011",
    user: {
        name: "Aisha Khan",
        email: "aisha.k@example.com"
    },
    type: "App Bug",
    description: "Map feature does not load correctly on the Firefox browser.",
    date: "2024-07-14",
    status: "In Progress",
  },
  {
    id: "REP-010",
    user: {
        name: "John Doe",
        email: "john.d@example.com"
    },
    type: "Suggestion",
    description: "It would be great to have a dark mode.",
    date: "2024-07-13",
    status: "Resolved",
  },
  {
    id: "REP-009",
    user: {
        name: "Jane Smith",
        email: "jane.s@example.com"
    },
    type: "Safety Incident",
    description: "Suspicious individual near the park.",
    date: "2024-07-12",
    status: "Closed",
  },
   {
    id: "REP-008",
    user: {
        name: "Sam Wilson",
        email: "sam.w@example.com"
    },
    type: "App Bug",
    description: "Cannot upload photo on the experience page.",
    date: "2024-07-11",
    status: "New",
  },
];

export default function ReportsPage() {
  const { toast } = useToast();
  const [userReports, setUserReports] = useState(initialUserReports);

  const handleStatusChange = (reportId: string, newStatus: ReportStatus) => {
    setUserReports(prevReports => 
      prevReports.map(report => 
        report.id === reportId ? { ...report, status: newStatus } : report
      )
    );
    toast({
      title: "Report Status Updated",
      description: `Report ${reportId} has been marked as ${newStatus}.`
    })
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <FileText />
            User Reports
        </CardTitle>
        <CardDescription>
          A comprehensive list of all reports submitted by users.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {userReports.map((report) => (
              <TableRow key={report.id}>
                <TableCell>
                  <div className="font-medium">{report.user.name}</div>
                  <div className="text-sm text-muted-foreground">{report.user.email}</div>
                </TableCell>
                <TableCell>
                    <Badge variant="secondary">{report.type}</Badge>
                </TableCell>
                <TableCell className="max-w-sm truncate">{report.description}</TableCell>
                <TableCell>{report.date}</TableCell>
                <TableCell>
                   <Badge variant={statusColors[report.status as ReportStatus]}>{report.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleStatusChange(report.id, "In Progress")}>Mark as In Progress</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusChange(report.id, "Resolved")}>Mark as Resolved</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusChange(report.id, "Closed")}>Mark as Closed</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

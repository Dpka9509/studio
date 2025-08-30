
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, FileText, User, MapPin, MoreHorizontal, Activity, Users, FileWarning, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Placeholder data for panic alerts and reports
const initialPanicAlerts = [
  {
    id: "PANIC-001",
    user: {
      name: "John Doe",
      avatar: "https://picsum.photos/100?random=10",
    },
    location: "29.95, -90.08", // Example coordinates
    timestamp: "2 minutes ago",
  },
  {
    id: "PANIC-002",
    user: {
      name: "Jane Smith",
      avatar: "https://picsum.photos/100?random=11",
    },
    location: "40.71, -74.00",
    timestamp: "5 minutes ago",
  },
];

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
];

const recentIncidents = [
    {
        title: "Server latency issue",
        status: "Open",
        priority: "High",
        reportedDate: "2024-07-30"
    },
    {
        title: "Database errors",
        status: "In Progress",
        priority: "High",
        reportedDate: "2024-07-30"
    },
    {
        title: "Deployment failure",
        status: "Resolved",
        priority: "Medium",
        reportedDate: "2024-07-29"
    },
    {
        title: "API errors",
        status: "Open",
        priority: "High",
        reportedDate: "2024-07-29"
    },
    {
        title: "SSL certificate expired",
        status: "Closed",
        priority: "Low",
        reportedDate: "2024-07-28"
    }
]

type ReportStatus = "New" | "In Progress" | "Resolved" | "Closed" | "Open";
type Priority = "High" | "Medium" | "Low";

const statusColors: Record<ReportStatus, "destructive" | "secondary" | "default" | "outline"> = {
    "New": "destructive",
    "In Progress": "secondary",
    "Resolved": "default",
    "Closed": "outline",
    "Open": "destructive"
};

const priorityColors: Record<Priority, "destructive" | "secondary" | "outline"> = {
    "High": "destructive",
    "Medium": "secondary",
    "Low": "outline"
}


export default function AdminDashboardPage() {
  const { toast } = useToast();
  const [panicAlerts, setPanicAlerts] = useState<any[]>([]);
  const [userReports, setUserReports] = useState(initialUserReports);
  
  useEffect(() => {
    const q = query(collection(db, "panic_alerts"), where("active", "==", true));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const alerts: any[] = [];
        querySnapshot.forEach((doc) => {
            alerts.push({ id: doc.id, ...doc.data() });
        });
        setPanicAlerts(alerts);
    });

    return () => unsubscribe();
  }, []);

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
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Alerts
              </CardTitle>
              <ShieldAlert className="h-4 w-4 text-muted-foreground text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">+{panicAlerts.length}</div>
              <p className="text-xs text-muted-foreground">
                Live alerts needing immediate attention
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                New Reports
              </CardTitle>
              <FileWarning className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{initialUserReports.filter(r => r.status === 'New').length}</div>
              <p className="text-xs text-muted-foreground">
                Unassigned reports from users
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+2350</div>
              <p className="text-xs text-muted-foreground">
                +180.1% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Safety Score
              </CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+92.5%</div>
              <p className="text-xs text-muted-foreground">
                Based on recent incident reports
              </p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
             <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="text-destructive"/>
                Live Alerts
              </CardTitle>
              <CardDescription>
                Real-time stream of new incidents.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {panicAlerts.length === 0 ? (
                 <div className="flex h-64 items-center justify-center text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        <span>Waiting for new incidents...</span>
                    </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {panicAlerts.map(alert => (
                    <div key={alert.id} className="flex items-center gap-4 p-3 bg-destructive/10 rounded-lg">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={alert.userAvatar} />
                            <AvatarFallback>{alert.userName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <p className="font-semibold">{alert.userName}</p>
                            <p className="text-sm text-muted-foreground">Panic alert activated</p>
                        </div>
                        <div className="text-right">
                           <p className="font-mono text-sm">{alert.location.lat.toFixed(4)}, {alert.location.lng.toFixed(4)}</p>
                           <a href={`https://www.google.com/maps?q=${alert.location.lat},${alert.location.lng}`} target="_blank" rel="noopener noreferrer">
                            <Button variant="link" className="h-auto p-0 text-xs">View on Map</Button>
                           </a>
                        </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText />
                Recent User Reports
              </CardTitle>
               <div className="flex justify-between items-center">
                 <CardDescription>
                    Incidents and feedback from users.
                  </CardDescription>
                  <Link href="/incidents">
                    <Button variant="outline" size="sm">View All</Button>
                  </Link>
               </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userReports.slice(0, 5).map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>
                        <div className="font-medium">{report.user.name}</div>
                        <div className="text-sm text-muted-foreground">{report.user.email}</div>
                      </TableCell>
                      <TableCell>
                          <Badge variant="secondary">{report.type}</Badge>
                      </TableCell>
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
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Recent Incidents</CardTitle>
                <CardDescription>A list of the most recent incidents.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Title</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Priority</TableHead>
                            <TableHead>Reported Date</TableHead>
                            <TableHead className="text-right">Options</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {recentIncidents.map((incident, index) => (
                            <TableRow key={index}>
                                <TableCell className="font-medium">{incident.title}</TableCell>
                                <TableCell>
                                    <Badge variant={statusColors[incident.status as ReportStatus]}>
                                        {incident.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Badge 
                                     variant={priorityColors[incident.priority as Priority]}
                                     className={cn(incident.priority === "Medium" && "bg-yellow-500 text-white")}
                                    >
                                        {incident.priority}
                                    </Badge>
                                </TableCell>
                                <TableCell>{incident.reportedDate}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon">
                                        <MoreHorizontal className="h-4 w-4" />
                                        <span className="sr-only">Options</span>
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  );
}

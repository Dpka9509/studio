
"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Users, ShieldAlert, ShieldCheck, FileText, Loader2, User, Bell } from "lucide-react";
import { collection, onSnapshot, query, where, getCountFromServer, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

interface Stats {
  totalIncidents: number;
  openIncidents: number;
  activeUsers: number;
}

interface ActivityLog {
    id: string;
    type: 'new_report' | 'panic_alert';
    message: string;
    createdAt: { seconds: number, nanoseconds: number };
    userId: string;
    experienceId?: string;
    userName?: string;
    userAvatar?: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const incidentsCollection = collection(db, "experiences");
        const usersCollection = collection(db, "users");
        const panicAlertsCollection = collection(db, "panic_alerts");

        const incidentsSnapshot = await getCountFromServer(incidentsCollection);
        const usersSnapshot = await getCountFromServer(usersCollection);
        const openAlertsSnapshot = await getCountFromServer(query(panicAlertsCollection, where("active", "==", true)));

        setStats({
          totalIncidents: incidentsSnapshot.data().count,
          activeUsers: usersSnapshot.data().count,
          openIncidents: openAlertsSnapshot.data().count,
        });

      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      }
    };

    // Listener for real-time stats updates (panic alerts)
    const alertsQuery = query(collection(db, "panic_alerts"), where("active", "==", true));
    const unsubscribeAlerts = onSnapshot(alertsQuery, (snapshot) => {
        setStats(prev => prev ? { ...prev, openIncidents: snapshot.size } : null);
    });

    // Listener for recent activity (notifications)
    const activityQuery = query(collection(db, "notifications"), orderBy("createdAt", "desc"), limit(10));
    const unsubscribeActivity = onSnapshot(activityQuery, (snapshot) => {
        const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ActivityLog));
        setActivityLogs(logs);
    });

    Promise.all([fetchStats()]).then(() => setIsLoading(false));
    
    return () => {
        unsubscribeAlerts();
        unsubscribeActivity();
    };

  }, []);

  const formatTimeAgo = (timestamp: ActivityLog["createdAt"]) => {
      if (!timestamp) return "N/A";
      const date = new Date(timestamp.seconds * 1000);
      return `${formatDistanceToNow(date)} ago`;
  }

  const getActivityIcon = (type: ActivityLog['type']) => {
    switch (type) {
        case 'new_report':
            return <FileText className="h-5 w-5 text-blue-500" />;
        case 'panic_alert':
            return <ShieldAlert className="h-5 w-5 text-red-500" />;
        default:
            return <Bell className="h-5 w-5 text-muted-foreground" />;
    }
  }


  return (
    <div className="flex flex-col gap-6">
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Incidents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{stats?.totalIncidents ?? 0}</div>}
            <p className="text-xs text-muted-foreground">All reports submitted by users.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Panic Alerts</CardTitle>
            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold text-destructive">{stats?.openIncidents ?? 0}</div>}
            <p className="text-xs text-muted-foreground">Urgent alerts needing attention.</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registered Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{stats?.activeUsers ?? 0}</div>}
            <p className="text-xs text-muted-foreground">Total users in the system.</p>
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-6 md:grid-cols-1">
           <Card className="flex flex-col">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>A log of recent system alerts and user reports.</CardDescription>
              </CardHeader>
              <CardContent>
                 {isLoading ? (
                    <div className="flex justify-center items-center h-48">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                 ) : activityLogs.length === 0 ? (
                    <div className="text-center py-16 text-muted-foreground">
                        <p>No recent activity.</p>
                    </div>
                 ) : (
                    <div className="space-y-4">
                        {activityLogs.map(log => (
                            <div key={log.id} className="flex items-center gap-4">
                                <div className="p-2 bg-muted rounded-full">
                                    {getActivityIcon(log.type)}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm">{log.message}</p>
                                    <p className="text-xs text-muted-foreground">
                                        <Link href={log.type === 'new_report' ? `/admin/reports` : `/admin/incidents`} className="hover:underline">
                                            {formatTimeAgo(log.createdAt)}
                                        </Link>
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                 )}
              </CardContent>
            </Card>
       </div>
    </div>
  );
}

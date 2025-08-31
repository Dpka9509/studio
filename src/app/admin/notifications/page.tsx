
"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Loader2, Bell, TriangleAlert, FileText, CheckCircle } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Notification {
  id: string;
  type: 'panic_alert' | 'new_report';
  title: string;
  message: string;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
  read: boolean;
  userId?: string;
  experienceId?: string;
}

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const notificationsCollection = collection(db, "notifications");
    // Query for unread notifications, ordered by creation date
    const q = query(notificationsCollection, where("read", "==", false), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notificationsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
      setNotifications(notificationsList);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching notifications:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const markAsRead = async (id: string) => {
    const notificationRef = doc(db, "notifications", id);
    try {
      await updateDoc(notificationRef, { read: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };
  
  const getNotificationStyle = (notification: Notification) => {
    switch (notification.type) {
        case "panic_alert":
            return {
                icon: TriangleAlert,
                className: "border-red-500/50 bg-red-500/10",
                iconClassName: "text-red-500"
            };
        case "new_report":
            return {
                icon: FileText,
                className: "border-blue-500/50 bg-blue-500/10",
                iconClassName: "text-blue-500"
            };
        default:
             return {
                icon: Bell,
                className: "border-border",
                iconClassName: "text-muted-foreground"
            };
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Notifications</CardTitle>
        <CardDescription>New system alerts and user reports will appear here. They will be removed once marked as read.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
             <CheckCircle className="h-12 w-12 mb-4 text-green-500" />
             <p className="text-lg font-medium">All caught up!</p>
             <p>No new notifications at the moment.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => {
                const styles = getNotificationStyle(notification);
                const Icon = styles.icon;
                const date = new Date(notification.createdAt.seconds * 1000);
                return (
                     <div key={notification.id} className={cn("flex items-start gap-4 p-4 rounded-lg border", styles.className, notification.read && "opacity-60 bg-transparent")}>
                         <div className={cn("p-2 rounded-full bg-background/70 mt-1", styles.iconClassName)}>
                            <Icon className="h-6 w-6" />
                         </div>
                         <div className="flex-1">
                             <div className="flex justify-between items-center">
                                 <h3 className="font-semibold text-card-foreground">{notification.title}</h3>
                                 <p className="text-xs text-muted-foreground" title={format(date, "PPP p")}>
                                    {formatDistanceToNow(date, { addSuffix: true })}
                                 </p>
                             </div>
                             <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                         </div>
                         {!notification.read && (
                             <Button variant="ghost" size="sm" onClick={() => markAsRead(notification.id)} className="shrink-0 self-center">
                                 <CheckCircle className="mr-2 h-4 w-4"/>
                                 Mark as read
                             </Button>
                         )}
                    </div>
                )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

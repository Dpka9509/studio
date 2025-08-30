
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Bell, Shield, ShieldAlert, ShieldCheck, UserPlus, FileWarning } from "lucide-react"
import { cn } from "@/lib/utils"

const notifications = [
  {
    id: 1,
    type: "panic",
    title: "Panic Button Activated",
    description: "User 'John Doe' activated their panic button near 'Main Street & 2nd Ave'.",
    timestamp: "Just now",
  },
  {
    id: 2,
    type: "new_report",
    title: "New High-Priority Report",
    description: "A new 'Safety Incident' report was filed for 'Downtown'.",
    timestamp: "2 mins ago",
  },
  {
    id: 3,
    type: "system_update",
    title: "System Update Complete",
    description: "The server has been updated to version 2.1.5.",
    timestamp: "15 mins ago",
  },
  {
    id: 4,
    type: "new_user",
    title: "New Staff Member Registered",
    description: "Aisha Khan has joined the staff.",
    timestamp: "1 hour ago",
  },
];

const getNotificationStyle = (type: string) => {
    switch(type) {
        case "panic":
            return {
                icon: ShieldAlert,
                className: "border-red-500/50 bg-red-500/10",
                iconClassName: "text-red-500"
            };
        case "new_report":
            return {
                icon: FileWarning,
                className: "border-yellow-500/50 bg-yellow-500/10",
                iconClassName: "text-yellow-500"
            };
        case "system_update":
            return {
                icon: ShieldCheck,
                className: "border-green-500/50 bg-green-500/10",
                iconClassName: "text-green-500"
            };
        case "new_user":
            return {
                icon: UserPlus,
                className: "border-blue-500/50 bg-blue-500/10",
                iconClassName: "text-blue-500"
            };
        default:
             return {
                icon: Bell,
                className: "border-border bg-secondary",
                iconClassName: "text-secondary-foreground"
            };
    }
}

export default function NotificationsPage() {
  return (
    <div className="space-y-4">
        <Card>
            <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Recent alerts and system messages.</CardDescription>
            </CardHeader>
        </Card>
          {notifications.map((notification) => {
              const styles = getNotificationStyle(notification.type);
              const Icon = styles.icon;
              return (
                  <Card key={notification.id} className={cn("overflow-hidden", styles.className)}>
                      <CardContent className="p-4 flex items-start gap-4">
                           <div className={cn("p-2 rounded-full bg-background/70 mt-1", styles.iconClassName)}>
                                <Icon className="h-6 w-6" />
                           </div>
                           <div className="flex-1">
                               <div className="flex justify-between items-center">
                                   <h3 className="font-semibold text-card-foreground">{notification.title}</h3>
                                   <p className="text-xs text-muted-foreground">{notification.timestamp}</p>
                               </div>
                               <p className="text-sm text-muted-foreground mt-1">{notification.description}</p>
                           </div>
                      </CardContent>
                  </Card>
              );
          })}
      </div>
  );
}

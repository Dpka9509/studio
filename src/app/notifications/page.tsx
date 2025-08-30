
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bell, Shield, ShieldAlert, ShieldCheck, ShieldQuestion, Check, PhoneCall, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

const notifications = [
    {
    id: 5,
    type: "safety-check",
    title: "Safety Check 🚨",
    description: "We noticed you’ve been still for a while. Are you okay?",
    timestamp: "Just now",
  },
  {
    id: 1,
    type: "high-risk",
    title: "Entered a High-Risk Zone",
    description: "You have entered an area with a high number of reported incidents. Please be vigilant.",
    timestamp: "2 mins ago",
  },
  {
    id: 2,
    type: "moderate-risk",
    title: "Entered a Moderate-Risk Zone",
    description: "Use caution in this area. Some incidents have been reported recently.",
    timestamp: "15 mins ago",
  },
    {
    id: 3,
    type: "safe-zone",
    title: "You are in a Safe Zone",
    description: "This area has a low number of reported incidents. Enjoy your time!",
    timestamp: "1 hour ago",
  },
  {
    id: 4,
    type: "moderate-risk",
    title: "Entered a Moderate-Risk Zone",
    description: "Use caution in this area. Some incidents have been reported recently.",
    timestamp: "3 hours ago",
  },
];

const getNotificationStyle = (type: string) => {
    switch(type) {
        case "high-risk":
            return {
                icon: ShieldAlert,
                className: "bg-destructive/10 border-destructive/50 text-destructive-foreground",
                iconClassName: "text-destructive"
            };
        case "moderate-risk":
            return {
                icon: Shield,
                className: "bg-yellow-500/10 border-yellow-500/50 text-yellow-foreground",
                iconClassName: "text-yellow-500"
            };
        case "safe-zone":
            return {
                icon: ShieldCheck,
                className: "bg-green-500/10 border-green-500/50 text-green-foreground",
                iconClassName: "text-green-500"
            };
        case "safety-check":
            return {
                icon: ShieldQuestion,
                className: "bg-yellow-500/10 border-yellow-500/50 text-yellow-foreground",
                iconClassName: "text-yellow-500"
            };
        default:
             return {
                icon: Bell,
                className: "bg-secondary",
                iconClassName: "text-secondary-foreground"
            };
    }
}

export default function NotificationsPage() {
    const router = useRouter();
    const { toast } = useToast();

    const handleAllGood = () => {
        toast({
            title: "Glad to hear it!",
            description: "Your safety check has been dismissed. Stay safe!",
        });
    };

    const handleEmergencyCall = () => {
        window.location.href = "tel:112";
    };

    const handleSendAlert = () => {
        router.push("/emergency");
    };

  return (
    <div className="container max-w-3xl py-8">
       <div className="flex items-center gap-4 mb-8">
          <Bell className="h-8 w-8"/>
          <h1 className="text-3xl font-bold">Notifications</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Alerts</CardTitle>
          <CardDescription>
            Here is a log of your recent safety notifications.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                {notifications.map((notification) => {
                    const styles = getNotificationStyle(notification.type);
                    const Icon = styles.icon;
                    return (
                        <div key={notification.id} className={cn("flex flex-col gap-4 p-4 rounded-lg border", styles.className)}>
                             <div className="flex items-start gap-4">
                                <div className={cn("p-2 rounded-full bg-background mt-1", styles.iconClassName)}>
                                    <Icon className="h-6 w-6" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-semibold">{notification.title}</h3>
                                        <p className="text-xs text-muted-foreground">{notification.timestamp}</p>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1">{notification.description}</p>
                                </div>
                            </div>
                            {notification.type === 'safety-check' && (
                                <div className="flex justify-end gap-2">
                                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={handleAllGood}>
                                      <Check className="mr-2 h-4 w-4" />
                                      All Good
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={handleEmergencyCall}>
                                      <PhoneCall className="mr-2 h-4 w-4" />
                                      Call
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={handleSendAlert}>
                                      <TriangleAlert className="mr-2 h-4 w-4" />
                                      Alert
                                    </Button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}

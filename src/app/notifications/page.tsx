
"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bell, Loader2, MessageSquare, Star, ThumbsUp, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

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
  likes: number;
  comments: any[];
}

export default function NotificationsPage() {
  const [incidents, setIncidents] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const incidentsCollection = collection(db, "experiences");
    // Get the 20 most recent incidents to act as a notification feed
    const q = query(incidentsCollection, orderBy("createdAt", "desc"), limit(20));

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
      if (!timestamp) return "A while ago";
      const date = new Date(timestamp.seconds * 1000);
      return `${formatDistanceToNow(date)} ago`;
  }

  return (
    <div className="container max-w-3xl py-8">
      <div className="flex items-center gap-4 mb-8">
        <Bell className="h-8 w-8" />
        <h1 className="text-3xl font-bold">Recent Activity</h1>
      </div>
      
      <Card>
          <CardHeader>
              <CardTitle>Latest Incident Reports</CardTitle>
              <CardDescription>Here are the latest safety reports from the community.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : incidents.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
                 <Bell className="h-12 w-12 mb-4" />
                 <p className="text-lg font-medium">No recent reports</p>
                 <p>New community reports will appear here.</p>
              </div>
            ) : (
                <div className="space-y-6">
                    {incidents.map((incident, index) => (
                        <div key={incident.id}>
                            <div className="flex gap-4">
                                <Avatar>
                                    <AvatarImage src={incident.authorAvatar} alt={incident.authorName} />
                                    <AvatarFallback><User className="h-5 w-5"/></AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center">
                                        <p className="font-semibold">{incident.authorName} submitted a report</p>
                                        <p className="text-xs text-muted-foreground">{formatDate(incident.createdAt)}</p>
                                    </div>
                                    <Card className="mt-2">
                                        <CardHeader className="p-4">
                                            <CardTitle className="text-base">{incident.title}</CardTitle>
                                             <div className="flex items-center gap-1 pt-1">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} className={cn("w-4 h-4", i < incident.rating ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground/50")} />
                                                ))}
                                            </div>
                                        </CardHeader>
                                        <CardContent className="p-4 pt-0">
                                            <p className="text-sm text-muted-foreground">{incident.description}</p>
                                        </CardContent>
                                        <CardContent className="p-4 pt-0 flex gap-4 text-sm text-muted-foreground">
                                           <div className="flex items-center gap-1.5">
                                               <ThumbsUp className="w-4 h-4" />
                                               <span>{incident.likes || 0} Likes</span>
                                           </div>
                                            <div className="flex items-center gap-1.5">
                                               <MessageSquare className="w-4 h-4" />
                                               <span>{incident.comments?.length || 0} Comments</span>
                                           </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                            {index < incidents.length - 1 && <Separator className="mt-6" />}
                        </div>
                    ))}
                </div>
            )}
          </CardContent>
      </Card>
    </div>
  );
}

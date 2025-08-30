
"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Star, MessageSquare } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

interface Experience {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  title: string;
  description: string;
  rating: number;
  mediaUrl?: string;
  createdAt?: {
    seconds: number;
    nanoseconds: number;
  };
}

export default function AdminMessagesPage() {
  const [reports, setReports] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const reportsCollection = collection(db, "experiences");
        const q = query(reportsCollection, orderBy("createdAt", "desc"));
        const reportSnapshot = await getDocs(q);
        const reportsList = reportSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Experience));
        setReports(reportsList);
      } catch (error) {
        console.error("Error fetching reports:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchReports();
  }, []);
  
  const formatDate = (timestamp: Experience["createdAt"]) => {
      if (!timestamp) return "N/A";
      const date = new Date(timestamp.seconds * 1000);
      return `${formatDistanceToNow(date)} ago`;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <MessageSquare />
            User Reports & Messages
        </CardTitle>
        <CardDescription>Review all submitted incident reports and feedback from users.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
             <MessageSquare className="h-12 w-12 mb-4" />
             <p className="text-lg font-medium">No Reports Yet</p>
             <p>New user reports will appear here.</p>
          </div>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {reports.map((report) => (
              <AccordionItem value={report.id} key={report.id}>
                <AccordionTrigger>
                    <div className="flex items-center gap-4 w-full">
                         <Avatar>
                          <AvatarImage src={report.authorAvatar} alt={report.authorName} />
                          <AvatarFallback>{report.authorName?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 text-left">
                            <p className="font-semibold">{report.title}</p>
                            <p className="text-sm text-muted-foreground">
                                By {report.authorName} &middot; {formatDate(report.createdAt)}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 pr-4">
                            <Badge variant={report.rating > 3 ? "secondary" : "destructive"}>
                                <Star className="w-3 h-3 mr-1" /> {report.rating}
                            </Badge>
                        </div>
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                   <div className="pl-14 pr-4 space-y-4">
                     <p className="text-base text-muted-foreground whitespace-pre-wrap">{report.description}</p>
                     {report.mediaUrl && (
                        <div className="relative aspect-video w-full max-w-md rounded-lg overflow-hidden">
                           <Image src={report.mediaUrl} alt="User submitted media" layout="fill" className="object-cover" />
                        </div>
                     )}
                   </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}

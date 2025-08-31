
"use client";

import { useState, useEffect } from "react";
import { Star, ThumbsUp, MessageSquare, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { formatDistanceToNow } from "date-fns";

interface Experience {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  title: string;
  description:string;
  rating: number;
  mediaUrl?: string;
  createdAt?: {
    seconds: number;
    nanoseconds: number;
  };
  likes: number;
  comments: any[];
}


export default function CommunityPage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const experiencesCollection = collection(db, "experiences");
    const q = query(experiencesCollection, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const experiencesList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Experience));
      setExperiences(experiencesList);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching experiences:", error);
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
    <main className="container max-w-3xl py-8">
      <div className="flex items-center gap-4 mb-8">
        <Users className="h-8 w-8" />
        <h1 className="text-3xl font-bold">Community Feed</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Experiences</CardTitle>
          <CardDescription>
            See what other travelers are sharing about their safety experiences.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
           {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : experiences.length === 0 ? (
             <div className="text-center py-16 text-muted-foreground">
                <p className="font-semibold">No experiences shared yet.</p>
                <p className="text-sm">Be the first to share a safety report!</p>
             </div>
          ) : (
            experiences.map((exp) => (
              <Card key={exp.id} className="overflow-hidden">
                  <CardHeader>
                      <div className="flex items-start gap-4">
                          <Avatar>
                              <AvatarImage src={exp.authorAvatar} alt={exp.authorName} data-ai-hint="person face" />
                              <AvatarFallback>{exp.authorName?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                              <div className="flex justify-between items-start">
                                  <div>
                                      <p className="font-semibold">{exp.authorName}</p>
                                      <p className="text-xs text-muted-foreground">{formatDate(exp.createdAt)}</p>
                                  </div>
                                  <div className="flex items-center gap-1">
                                      {[...Array(5)].map((_, i) => (
                                          <Star key={i} className={cn("w-5 h-5", i < exp.rating ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground")} />
                                      ))}
                                  </div>
                              </div>
                          </div>
                      </div>
                  </CardHeader>
                {exp.mediaUrl && (
                  <div className="aspect-video relative w-full">
                    <Image src={exp.mediaUrl} alt={exp.title} layout="fill" className="object-cover" data-ai-hint="incident photo" />
                  </div>
                )}
                <CardContent className="p-6 pt-4">
                  <h3 className="text-xl font-bold mb-2">{exp.title}</h3>
                  <p className="text-muted-foreground">{exp.description}</p>
                </CardContent>
                <CardFooter className="bg-muted/50 px-6 py-3 flex justify-between items-center">
                   <div className="flex gap-4 text-muted-foreground">
                      <Button variant="ghost" size="sm" className="flex items-center gap-2">
                          <ThumbsUp className="w-4 h-4" />
                          <span>{exp.likes || 0}</span>
                      </Button>
                      <Button variant="ghost" size="sm" className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4" />
                          <span>{exp.comments?.length || 0}</span>
                      </Button>
                   </div>
                   <Badge variant={exp.rating > 3 ? "secondary" : "destructive"}>
                      {exp.rating > 3 ? "Positive" : "Negative"}
                   </Badge>
                </CardFooter>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </main>
  );
}


"use client";

import { useState } from "react";
import { Star, ThumbsUp, MessageSquare, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const experiences = [
    {
      id: 1,
      author: "Elena Rodriguez",
      avatarUrl: "https://picsum.photos/100?random=4",
      avatarHint: "woman smiling",
      title: "Well-Lit Path Near the River",
      description: "The new lights installed along the riverwalk make for a pleasant and safe evening stroll. I felt very comfortable walking there after sunset. Great improvement for the city!",
      rating: 5,
      mediaUrl: "https://picsum.photos/600/400?random=10",
      mediaHint: "lit pathway",
      timestamp: "2 hours ago",
      likes: 15,
      comments: 3,
    },
    {
      id: 2,
      author: "Ben Carter",
      avatarUrl: "https://picsum.photos/100?random=5",
      avatarHint: "man with beard",
      title: "Caution: Loose Pavement on Oak St",
      description: "Heads up, everyone. There's a section of loose pavement on Oak Street near the bakery. It's a bit of a tripping hazard, especially at night. Be careful!",
      rating: 2,
      mediaUrl: null,
      timestamp: "1 day ago",
      likes: 8,
      comments: 1,
    },
    {
      id: 3,
      author: "Sofia Chen",
      avatarUrl: "https://picsum.photos/100?random=6",
      avatarHint: "woman with glasses",
      title: "Helpful Staff at Central Station",
      description: "Lost my map and a staff member at the Central Station information desk was incredibly helpful. They gave me a new one and pointed out the safest routes to my hotel.",
      rating: 4,
      mediaUrl: "https://picsum.photos/600/400?random=11",
      mediaHint: "information desk",
      timestamp: "3 days ago",
      likes: 22,
      comments: 5,
    },
];

export default function CommunityPage() {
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
          {experiences.map((exp) => (
            <Card key={exp.id} className="overflow-hidden">
                <CardHeader>
                    <div className="flex items-start gap-4">
                        <Avatar>
                            <AvatarImage src={exp.avatarUrl} alt={exp.author} data-ai-hint={exp.avatarHint} />
                            <AvatarFallback>{exp.author.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold">{exp.author}</p>
                                    <p className="text-xs text-muted-foreground">{exp.timestamp}</p>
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
                  <Image src={exp.mediaUrl} alt={exp.title} layout="fill" className="object-cover" data-ai-hint={exp.mediaHint} />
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
                        <span>{exp.likes}</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        <span>{exp.comments}</span>
                    </Button>
                 </div>
                 <Badge variant={exp.rating > 3 ? "secondary" : "destructive"}>
                    {exp.rating > 3 ? "Positive" : "Negative"}
                 </Badge>
              </CardFooter>
            </Card>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}

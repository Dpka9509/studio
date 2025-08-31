
"use client";

import { useState, useEffect } from 'react';
import { doc, getDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { notFound } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, User, Calendar, Mail, FileText, Star, Phone, Home as HomeIcon } from 'lucide-react';
import { format, formatDistanceToNow } from "date-fns";

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'staff';
  photoURL?: string;
  createdAt?: {
    seconds: number;
    nanoseconds: number;
  };
  phone?: string;
  address?: string;
  emergencyContact?: string;
}

interface Experience {
  id: string;
  title: string;
  description: string;
  rating: number;
  createdAt?: {
    seconds: number;
    nanoseconds: number;
  };
}

export default function UserProfilePage({ params }: { params: { userId: string } }) {
  const [user, setUser] = useState<User | null>(null);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!params.userId) return;

      try {
        // Fetch user details
        const userDocRef = doc(db, 'users', params.userId);
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
          return notFound();
        }
        setUser({ id: userDoc.id, ...userDoc.data() } as User);

        // Fetch user's experiences
        const experiencesCollection = collection(db, "experiences");
        const q = query(experiencesCollection, where("authorId", "==", params.userId), orderBy("createdAt", "desc"));
        const experienceSnapshot = await getDocs(q);
        const experiencesList = experienceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Experience));
        setExperiences(experiencesList);

      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [params.userId]);
  
  const formatDate = (timestamp: User["createdAt"]) => {
      if (!timestamp) return "N/A";
      const date = new Date(timestamp.seconds * 1000);
      return format(date, "PPP");
  }

  const formatTimeAgo = (timestamp: Experience["createdAt"]) => {
      if (!timestamp) return "N/A";
      const date = new Date(timestamp.seconds * 1000);
      return `${formatDistanceToNow(date)} ago`;
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return notFound();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader className="text-center items-center">
            <Avatar className="w-24 h-24 mb-4 border-4 border-background shadow-lg">
              <AvatarImage src={user.photoURL} alt={user.name} />
              <AvatarFallback><User className="w-10 h-10" /></AvatarFallback>
            </Avatar>
            <CardTitle>{user.name}</CardTitle>
            <CardDescription>
                <Badge variant={user.role === 'staff' ? 'default' : 'secondary'}>
                    {user.role}
                </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
                <Mail className="h-4 w-4"/>
                <a href={`mailto:${user.email}`} className="truncate hover:underline">{user.email}</a>
            </div>
             <div className="flex items-center gap-2">
                <Phone className="h-4 w-4"/>
                <span>{user.phone || 'Not provided'}</span>
            </div>
             <div className="flex items-start gap-2">
                <HomeIcon className="h-4 w-4 mt-0.5"/>
                <span className="flex-1">{user.address || 'Not provided'}</span>
            </div>
            <div className="flex items-center gap-2 font-medium text-destructive/80">
                <User className="h-4 w-4"/>
                <span>{user.emergencyContact || 'Not provided'} (Emergency)</span>
            </div>
            <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4"/>
                <span>Joined on {formatDate(user.createdAt)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText />
              User's Incident Reports ({experiences.length})
            </CardTitle>
            <CardDescription>A list of all incidents reported by {user.name}.</CardDescription>
          </CardHeader>
          <CardContent>
            {experiences.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                     <FileText className="h-12 w-12 mb-4" />
                     <p className="text-lg font-medium">No Reports Found</p>
                     <p>This user has not submitted any reports yet.</p>
                 </div>
            ) : (
                <div className="space-y-4">
                    {experiences.map(exp => (
                        <Card key={exp.id} className="bg-muted/50">
                            <CardHeader className="p-4">
                               <div className="flex justify-between items-start">
                                    <div>
                                       <CardTitle className="text-base">{exp.title}</CardTitle>
                                       <CardDescription className="text-xs pt-1">{formatTimeAgo(exp.createdAt)}</CardDescription>
                                    </div>
                                    <Badge variant={exp.rating > 3 ? "secondary" : "destructive"}>
                                        <Star className="w-3 h-3 mr-1" /> {exp.rating}
                                    </Badge>
                               </div>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                                <p className="text-sm text-muted-foreground">{exp.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

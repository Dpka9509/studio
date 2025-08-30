
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, MoreHorizontal, Shield, User as UserIcon, Loader2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { formatDistanceToNow } from 'date-fns';
import Link from "next/link";


interface AppUser {
    id: string;
    name: string;
    email: string;
    photoURL: string;
    role: "user" | "staff";
    createdAt: any;
}


export default function UsersPage() {
    const [users, setUsers] = useState<AppUser[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const usersCollection = collection(db, "users");
                const q = query(usersCollection, orderBy("createdAt", "desc"));
                const querySnapshot = await getDocs(q);
                const usersList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppUser));
                setUsers(usersList);
            } catch (error) {
                console.error("Error fetching users:", error);
                // You might want to show a toast message here
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

  if (loading) {
    return (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin" />
        </div>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row justify-between items-center">
        <div>
            <CardTitle className="flex items-center gap-2">
                <Users />
                User Management
            </CardTitle>
            <CardDescription>
              A list of all registered users in the system.
            </CardDescription>
        </div>
        <Link href="/register">
          <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Add New Staff
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                    <div className="flex items-center gap-3">
                        <Avatar>
                            <AvatarImage src={user.photoURL} alt={user.name}/>
                            <AvatarFallback>{user.name ? user.name.charAt(0) : 'U'}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="font-medium">{user.name || 'N/A'}</div>
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                    </div>
                </TableCell>
                <TableCell>
                    <Badge variant={user.role === 'staff' ? 'destructive' : 'secondary'}>
                        {user.role === 'staff' ? <Shield className="mr-1 h-3 w-3"/> : <UserIcon className="mr-1 h-3 w-3" />}
                        {user.role}
                    </Badge>
                </TableCell>
                 <TableCell>
                    {user.createdAt && user.createdAt.toDate ? formatDistanceToNow(user.createdAt.toDate(), { addSuffix: true }) : 'N/A'}
                 </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

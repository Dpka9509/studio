"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { User, Edit, Lock, Bell, Globe, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();

  const handleLogout = () => {
    // In a real app, you'd handle clearing session/token here
    console.log("User logged out");
    router.push("/");
  };

  return (
    <div className="flex justify-center items-start min-h-screen bg-background p-4 pt-8">
      <Card className="w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
        <CardHeader className="text-center bg-muted/30 p-6">
          <div className="flex justify-center mb-4">
            <Avatar className="w-28 h-28 border-4 border-background shadow-md">
              <AvatarImage src="https://picsum.photos/200" alt="User profile photo" data-ai-hint="person face" />
              <AvatarFallback>
                <User className="w-12 h-12" />
              </AvatarFallback>
            </Avatar>
          </div>
          <CardTitle className="text-2xl font-bold">John Doe</CardTitle>
          <p className="text-muted-foreground">john.doe@example.com</p>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 space-y-2">
          <ProfileButton icon={Edit} label="Edit Profile" />
          <ProfileButton icon={Lock} label="Change Password" />
          <Separator className="my-3" />
          <ProfileButton icon={Bell} label="Notification Settings" />
          <ProfileButton icon={Globe} label="Language Preferences" />
          <Separator className="my-3" />
           <Button
            variant="destructive"
            className="w-full justify-start text-base h-12"
            onClick={handleLogout}
          >
            <LogOut className="mr-3 h-5 w-5" />
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileButton({ icon: Icon, label }: { icon: React.ElementType, label: string }) {
  return (
    <Button variant="ghost" className="w-full justify-start text-base h-12">
      <Icon className="mr-3 h-5 w-5 text-muted-foreground" />
      <span>{label}</span>
    </Button>
  );
}
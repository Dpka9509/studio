
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { User, Edit, Lock, Bell, Globe, LogOut, ChevronRight, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocation } from "@/hooks/use-location";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";


export default function ProfilePage() {
  const router = useRouter();

  const handleLogout = () => {
    console.log("User logged out");
    router.push("/");
  };

  return (
    <div className="container max-w-2xl py-8">
      <div className="flex flex-col items-center gap-4 mb-8">
        <Avatar className="w-24 h-24 border-4 border-background shadow-lg">
          <AvatarImage src="https://picsum.photos/200" alt="User profile photo" data-ai-hint="person face" />
          <AvatarFallback>
            <User className="w-10 h-10" />
          </AvatarFallback>
        </Avatar>
        <div className="text-center">
          <h1 className="text-2xl font-bold">John Doe</h1>
          <p className="text-muted-foreground">john.doe@example.com</p>
        </div>
        <Button size="sm">
          <Edit className="mr-2 h-4 w-4" />
          Edit Profile
        </Button>
      </div>

      <Card>
        <CardContent className="p-2">
          <LocationSettings/>
          <Separator />
          <ProfileButton icon={Lock} label="Change Password" />
          <Separator />
          <ProfileButton icon={Bell} label="Notification Settings" />
          <ProfileButton icon={Globe} label="Language Preferences" />
        </CardContent>
      </Card>
      
      <Card className="mt-4">
        <CardContent className="p-2">
           <Button
            variant="ghost"
            className="w-full justify-start text-base h-12 text-red-500 hover:text-red-600 hover:bg-red-50"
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
    <Button variant="ghost" className="w-full justify-between text-base h-14 px-4">
      <div className="flex items-center">
        <Icon className="mr-4 h-6 w-6 text-muted-foreground" />
        <span>{label}</span>
      </div>
      <ChevronRight className="h-5 w-5 text-muted-foreground" />
    </Button>
  );
}

function LocationSettings() {
  const { isEnabled, setIsEnabled, permissionState } = useLocation();

  return (
      <div className="flex items-center justify-between w-full h-14 px-4">
        <div className="flex items-center">
            <MapPin className="mr-4 h-6 w-6 text-muted-foreground" />
            <Label htmlFor="location-toggle" className="text-base cursor-pointer">Live Location Tracking</Label>
        </div>
        <Switch
            id="location-toggle"
            checked={isEnabled}
            onCheckedChange={setIsEnabled}
            disabled={permissionState === 'denied'}
        />
    </div>
  )
}

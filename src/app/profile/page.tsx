
"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { User, Edit, Lock, Bell, Globe, LogOut, ChevronRight, Save, XCircle, Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfilePage() {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  
  // State for profile data
  const [name, setName] = useState("John Doe");
  const [email, setEmail] = useState("john.doe@example.com");
  const [profilePhoto, setProfilePhoto] = useState("https://picsum.photos/200");
  
  // Temporary state while editing
  const [tempName, setTempName] = useState(name);
  const [tempEmail, setTempEmail] = useState(email);

  const handleLogout = () => {
    console.log("User logged out");
    router.push("/");
  };

  const handleEdit = () => {
    setTempName(name);
    setTempEmail(email);
    setIsEditing(true);
  };

  const handleSave = () => {
    // Here you would typically make an API call to save the data
    setName(tempName);
    setEmail(tempEmail);
    console.log("Saving profile:", { name: tempName, email: tempEmail });
    setIsEditing(false);
  };
  
  const handleCancel = () => {
    // Reset temporary state and exit editing mode
    setIsEditing(false);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="container max-w-2xl py-8">
      <div className="flex flex-col items-center gap-4 mb-8">
        <div className="relative">
          <Avatar className="w-24 h-24 border-4 border-background shadow-lg">
            <AvatarImage src={profilePhoto} alt="User profile photo" data-ai-hint="person face" />
            <AvatarFallback>
              <User className="w-10 h-10" />
            </AvatarFallback>
          </Avatar>
          {isEditing && (
            <label htmlFor="photo-upload" className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground rounded-full p-2 cursor-pointer hover:bg-primary/90 transition-colors">
              <Camera className="w-4 h-4" />
              <input id="photo-upload" type="file" className="sr-only" accept="image/*" onChange={handlePhotoChange} />
            </label>
          )}
        </div>
        <div className="text-center">
            {isEditing ? (
              <div className="grid gap-4 mt-4 w-full max-w-sm">
                 <div>
                    <Label htmlFor="name" className="sr-only">Name</Label>
                    <Input id="name" value={tempName} onChange={(e) => setTempName(e.target.value)} className="text-center text-2xl font-bold h-12" />
                 </div>
                 <div>
                    <Label htmlFor="email" className="sr-only">Email</Label>
                    <Input id="email" type="email" value={tempEmail} onChange={(e) => setTempEmail(e.target.value)} className="text-center text-muted-foreground h-10" />
                 </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold">{name}</h1>
                <p className="text-muted-foreground">{email}</p>
              </>
            )}
        </div>
        
        {isEditing ? (
          <div className="flex gap-2 mt-4">
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" /> Save Changes
            </Button>
            <Button variant="outline" onClick={handleCancel}>
               <XCircle className="mr-2 h-4 w-4" /> Cancel
            </Button>
          </div>
        ) : (
          <Button size="sm" onClick={handleEdit}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-2">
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

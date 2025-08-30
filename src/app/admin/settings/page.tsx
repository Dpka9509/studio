
"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { User, Edit, Lock, Bell, Users, Save, XCircle, Loader2 } from "lucide-react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import Link from "next/link";

export default function AdminSettingsPage() {
  const [user, loading] = useAuthState(auth);
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  
  // Dummy state for notification toggles
  const [panicAlerts, setPanicAlerts] = useState(true);
  const [newReports, setNewReports] = useState(true);
  const [userMessages, setUserMessages] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.displayName || "Admin User");
      setEmail(user.email || "");
    }
  }, [user]);

  if (loading || !user) {
    return <div className="flex h-full items-center justify-center"><Loader2 className="h-12 w-12 animate-spin"/></div>
  }

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };
  
  const handleSave = async () => {
      setIsSaving(true);
      // Here you would typically call an update function.
      // For this demo, we'll just simulate it.
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast({ title: "Profile Updated", description: "Your changes have been saved." });
      setIsEditing(false);
      setIsSaving(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Profile Card */}
        <div className="lg:col-span-1">
             <Card>
                <CardHeader className="text-center">
                    <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-background shadow-lg">
                        <AvatarImage src={user.photoURL || "https://picsum.photos/100"} alt={name} data-ai-hint="person face" />
                        <AvatarFallback><User className="w-10 h-10" /></AvatarFallback>
                    </Avatar>
                     {isEditing ? (
                         <div className="space-y-2">
                             <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="text-center font-bold text-2xl h-12" disabled={isSaving}/>
                             <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="text-center text-muted-foreground" disabled={isSaving}/>
                         </div>
                     ) : (
                         <>
                            <CardTitle>{name}</CardTitle>
                            <CardDescription>{email}</CardDescription>
                         </>
                     )}
                </CardHeader>
                <CardContent className="text-center">
                     {isEditing ? (
                        <div className="flex justify-center gap-2">
                            <Button onClick={handleSave} disabled={isSaving}>
                                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4" />}
                                Save
                            </Button>
                            <Button variant="ghost" onClick={handleCancel} disabled={isSaving}>
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancel
                            </Button>
                        </div>
                     ) : (
                        <Button onClick={handleEdit}><Edit className="mr-2 h-4 w-4"/>Edit Profile</Button>
                     )}
                </CardContent>
             </Card>
        </div>

        {/* Right Column - Settings Cards */}
        <div className="lg:col-span-2 flex flex-col gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Lock/>Security</CardTitle>
                    <CardDescription>Manage your account security settings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label htmlFor="current-password">Current Password</Label>
                        <Input id="current-password" type="password" placeholder="••••••••" />
                    </div>
                    <div>
                        <Label htmlFor="new-password">New Password</Label>
                        <Input id="new-password" type="password" placeholder="••••••••" />
                    </div>
                    <Button>Change Password</Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Bell/>Notifications</CardTitle>
                    <CardDescription>Select which notifications you want to receive.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <Label htmlFor="panic-alerts" className="font-normal flex flex-col gap-1">
                          <span>Panic Alerts</span>
                          <span className="text-xs text-muted-foreground">Receive real-time alerts for panic button presses.</span>
                        </Label>
                        <Switch id="panic-alerts" checked={panicAlerts} onCheckedChange={setPanicAlerts} />
                    </div>
                     <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <Label htmlFor="new-reports" className="font-normal flex flex-col gap-1">
                          <span>New Incident Reports</span>
                          <span className="text-xs text-muted-foreground">Get notified when a new user report is submitted.</span>
                        </Label>
                        <Switch id="new-reports" checked={newReports} onCheckedChange={setNewReports}/>
                    </div>
                     <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <Label htmlFor="user-messages" className="font-normal flex flex-col gap-1">
                          <span>User Messages</span>
                           <span className="text-xs text-muted-foreground">Be alerted about new direct messages from users.</span>
                        </Label>
                        <Switch id="user-messages" checked={userMessages} onCheckedChange={setUserMessages}/>
                    </div>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Users/>User Management</CardTitle>
                    <CardDescription>Manage user roles and permissions.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Link href="/admin/users">
                        <Button variant="outline">Go to User Management</Button>
                    </Link>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}

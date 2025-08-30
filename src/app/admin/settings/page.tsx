
"use client"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { User, KeyRound, Bell, Palette, Save } from "lucide-react"

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    name: "Admin User",
    email: "admin@example.com",
    avatar: "https://picsum.photos/100",
  })
  const [notifications, setNotifications] = useState({
    emailOnNewReport: true,
    emailOnPanicAlert: true,
    pushForHighPriority: false,
  })
  const { toast } = useToast()

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value })
  }

  const handleNotificationChange = (name: string, value: boolean) => {
    setNotifications({ ...notifications, [name]: value })
  }

  const handleSaveChanges = () => {
    console.log("Saving settings...", { profile, notifications })
    toast({
      title: "Settings Saved",
      description: "Your changes have been successfully saved.",
    })
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>Manage your public profile and account information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={profile.avatar} />
              <AvatarFallback><User /></AvatarFallback>
            </Avatar>
            <Button variant="outline">Change Photo</Button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" value={profile.name} onChange={handleProfileChange} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" value={profile.email} onChange={handleProfileChange} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
          <CardDescription>Manage your password and security settings.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label>Change Password</Label>
              <p className="text-sm text-muted-foreground">Last changed 3 months ago.</p>
            </div>
            <Button variant="outline"><KeyRound className="mr-2"/>Change Password</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage how you receive notifications.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg border">
            <Label htmlFor="emailOnNewReport">Email on new reports</Label>
            <Switch id="emailOnNewReport" checked={notifications.emailOnNewReport} onCheckedChange={(c) => handleNotificationChange("emailOnNewReport", c)} />
          </div>
           <div className="flex items-center justify-between p-4 rounded-lg border">
            <Label htmlFor="emailOnPanicAlert">Email on panic alerts</Label>
            <Switch id="emailOnPanicAlert" checked={notifications.emailOnPanicAlert} onCheckedChange={(c) => handleNotificationChange("emailOnPanicAlert", c)} />
          </div>
           <div className="flex items-center justify-between p-4 rounded-lg border">
            <Label htmlFor="pushForHighPriority">Push notifications for high-priority incidents</Label>
            <Switch id="pushForHighPriority" checked={notifications.pushForHighPriority} onCheckedChange={(c) => handleNotificationChange("pushForHighPriority", c)} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSaveChanges}><Save className="mr-2"/>Save All Changes</Button>
      </div>
    </div>
  )
}

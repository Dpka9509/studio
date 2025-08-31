
"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { User, Edit, Lock, Bell, Globe, LogOut, ChevronRight, Save, XCircle, Camera, Loader2, Phone, Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "@/lib/firebase";
import { signOut, updateProfile as updateAuthProfile } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { uploadImage } from "../actions/cloudinary";
import { updateProfile } from "@/ai/flows/updateProfile";
import { doc, getDoc } from "firebase/firestore";

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, loading] = useAuthState(auth);
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  
  // Temporary state while editing
  const [tempName, setTempName] = useState("");
  const [tempEmail, setTempEmail] = useState("");
  const [tempPhone, setTempPhone] = useState("");
  const [tempAddress, setTempAddress] = useState("");
  const [tempEmergencyContact, setTempEmergencyContact] = useState("");
  const [newPhotoFile, setNewPhotoFile] = useState<File | null>(null);
  const [newPhotoPreview, setNewPhotoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.displayName || "");
      setEmail(user.email || "");
      setProfilePhoto(user.photoURL || "");

      // Fetch additional user data from Firestore
      const fetchUserData = async () => {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const data = userDoc.data();
          setPhone(data.phone || "");
          setAddress(data.address || "");
          setEmergencyContact(data.emergencyContact || "");
        }
      };
      fetchUserData();
    }
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    await signOut(auth);
    toast({ title: "Logged Out Successfully" });
    router.push("/");
  };

  const handleEdit = () => {
    setTempName(name);
    setTempEmail(email);
    setTempPhone(phone);
    setTempAddress(address);
    setTempEmergencyContact(emergencyContact);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setNewPhotoFile(null);
    setNewPhotoPreview(null);
    setIsEditing(false);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);

    try {
      let uploadedPhotoURL = profilePhoto;

      // 1. Upload new photo if one was selected
      if (newPhotoFile) {
        const formData = new FormData();
        formData.append("file", newPhotoFile);
        formData.append("folder", `profilePhotos/users/${user.uid}`);
        uploadedPhotoURL = await uploadImage(formData);
      }

      // 2. Update Firebase Auth profile (client-side)
      await updateAuthProfile(user, {
        displayName: tempName,
        photoURL: uploadedPhotoURL,
      });

      // 3. Update Firestore document via secure Genkit flow
      const updateResult = await updateProfile({
          uid: user.uid,
          name: tempName,
          email: tempEmail, // Note: changing email in Firestore, not in Auth
          photoURL: uploadedPhotoURL,
          phone: tempPhone,
          address: tempAddress,
          emergencyContact: tempEmergencyContact,
      });

      if (!updateResult.success) {
          throw new Error(updateResult.message || "Failed to update profile in database.");
      }
      
      // 4. Update local state
      setName(tempName);
      setEmail(tempEmail);
      setPhone(tempPhone);
      setAddress(tempAddress);
      setEmergencyContact(tempEmergencyContact);
      setProfilePhoto(uploadedPhotoURL);
      
      toast({ title: "Profile Updated", description: "Your changes have been saved." });
      setIsEditing(false);
      setNewPhotoFile(null);
      setNewPhotoPreview(null);
    } catch (error: any) {
      console.error("Error updating profile:", error);
      toast({ variant: "destructive", title: "Update Failed", description: error.message || "Could not save your changes." });
    } finally {
        setIsSaving(false);
    }
  };
  
  if (loading || !user) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-12 w-12 animate-spin"/></div>
  }

  return (
    <div className="container max-w-2xl py-8">
      <div className="flex flex-col items-center gap-4 mb-8">
        <div className="relative">
          <Avatar className="w-24 h-24 border-4 border-background shadow-lg">
            <AvatarImage src={newPhotoPreview || profilePhoto} alt="User profile photo" data-ai-hint="person face" />
            <AvatarFallback>
              <User className="w-10 h-10" />
            </AvatarFallback>
          </Avatar>
          {isEditing && (
            <label htmlFor="photo-upload" className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground rounded-full p-2 cursor-pointer hover:bg-primary/90 transition-colors">
              <Camera className="w-4 h-4" />
              <input id="photo-upload" type="file" className="sr-only" accept="image/*" onChange={handlePhotoChange} disabled={isSaving} />
            </label>
          )}
        </div>
        <div className="text-center w-full max-w-sm">
            {isEditing ? (
              <div className="grid gap-4 mt-4">
                 <div>
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" value={tempName} onChange={(e) => setTempName(e.target.value)} disabled={isSaving} />
                 </div>
                 <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={tempEmail} onChange={(e) => setTempEmail(e.target.value)} disabled={isSaving} />
                 </div>
                 <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" type="tel" value={tempPhone} onChange={(e) => setTempPhone(e.target.value)} disabled={isSaving} />
                 </div>
                 <div>
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" value={tempAddress} onChange={(e) => setTempAddress(e.target.value)} disabled={isSaving} />
                 </div>
                 <div>
                    <Label htmlFor="emergencyContact">Emergency Contact</Label>
                    <Input id="emergencyContact" type="tel" value={tempEmergencyContact} onChange={(e) => setTempEmergencyContact(e.target.value)} disabled={isSaving} />
                 </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold">{name}</h1>
                <p className="text-muted-foreground">{email}</p>
                <div className="mt-4 space-y-2 text-left">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{phone || "Not provided"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Home className="w-4 h-4 text-muted-foreground" />
                    <span>{address || "Not provided"}</span>
                  </div>
                   <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{emergencyContact || "Not provided"} (Emergency)</span>
                  </div>
                </div>
              </>
            )}
        </div>
        
        {isEditing ? (
          <div className="flex gap-2 mt-4">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
            <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
               <XCircle className="mr-2 h-4 w-4" /> Cancel
            </Button>
          </div>
        ) : (
          <Button size="sm" onClick={handleEdit} className="mt-4">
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

    
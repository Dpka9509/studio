
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { Camera, Eye, EyeOff, User, Phone } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { uploadImage } from "@/app/actions/cloudinary";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phone: z.string().min(1, "Phone number is required"),
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string(),
  profilePhoto: z.instanceof(File, { message: "Profile photo is required." }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function StaffSignupPage() {
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue("profilePhoto", file, { shouldValidate: true });
    }
  }

  async function onSubmit(values: z.infer<typeof signupSchema>) {
    let user;
    try {
      // Step 1: Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      user = userCredential.user;

      // Step 2: Upload profile photo to Cloudinary
      let photoURL = "";
      try {
        const formData = new FormData();
        formData.append("file", values.profilePhoto);
        formData.append("folder", `profilePhotos/users/${user.uid}`);
        photoURL = await uploadImage(formData);
      } catch (uploadError) {
        console.error("Cloudinary upload failed:", uploadError);
        toast({
          variant: "destructive",
          title: "Image Upload Failed",
          description: "Could not upload your profile picture. Please try another image.",
        });
        // Optionally delete the created user if photo upload is critical
        await user.delete();
        return; // Stop execution
      }
      
      // Step 3: Update Firebase Auth profile
      await updateProfile(user, {
          displayName: values.name,
          photoURL: photoURL
      });

      // Step 4: Save user info to Firestore with 'staff' role
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: values.name,
        email: values.email,
        phone: values.phone,
        photoURL: photoURL,
        role: "staff", // Assign staff role automatically
        createdAt: serverTimestamp(),
      });

      toast({
        title: "Staff Account Created",
        description: "The new staff account has been successfully created. You can now log in.",
      });
      
      // Step 5: Redirect to staff login page
      router.push("/staff-login");

    } catch (error: any) {
      console.error("Staff signup failed:", error);
      // This will catch errors from createUserWithEmailAndPassword, updateProfile, or setDoc
      let errorMessage = "An unexpected error occurred during signup.";
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email address is already in use.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast({
        variant: "destructive",
        title: "Signup Failed",
        description: errorMessage,
      });
       // If user was created but a later step failed, you might want to clean up.
      if (user) {
        try {
          await user.delete();
          console.log("Cleaned up partially created user.");
        } catch (cleanupError) {
          console.error("Failed to clean up user:", cleanupError);
        }
      }
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-muted/40 px-4 py-12">
      <div className="w-full max-w-md">
        <Card className="shadow-lg">
          <CardHeader className="space-y-1 text-center p-6">
            <CardTitle className="text-2xl font-bold tracking-tight">
              Create a Staff Account
            </CardTitle>
            <CardDescription>
              Register a new member for the administrative team.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                 <FormField
                  control={form.control}
                  name="profilePhoto"
                  render={({ field }) => (
                    <FormItem>
                       <FormLabel>Profile Photo</FormLabel>
                        <div className="flex items-center gap-4">
                          <Avatar className="h-16 w-16">
                            {previewImage ? (
                               <Image src={previewImage} alt="Preview" layout="fill" className="rounded-full object-cover" />
                            ) : (
                              <AvatarFallback>
                                <User className="h-8 w-8" />
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <Button asChild variant="outline" disabled={form.formState.isSubmitting}>
                            <label htmlFor="photo-upload" className="cursor-pointer">
                                <Camera className="mr-2 h-4 w-4" />
                                Upload
                            </label>
                          </Button>
                          <FormControl>
                            <Input id="photo-upload" type="file" className="sr-only" accept="image/*" onChange={handlePhotoChange} disabled={form.formState.isSubmitting} />
                          </FormControl>
                        </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Staff Member Name" {...field} disabled={form.formState.isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="staff.member@example.com"
                          {...field}
                          disabled={form.formState.isSubmitting}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                         <div className="relative">
                           <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                           <Input type="tel" placeholder="Staff contact number" {...field} className="pl-10" disabled={form.formState.isSubmitting}/>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                       <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            {...field}
                            disabled={form.formState.isSubmitting}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </FormControl>
                      <FormDescription>
                        Must be at least 8 characters long.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                       <FormControl>
                        <div className="relative">
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="••••••••"
                            {...field}
                            disabled={form.formState.isSubmitting}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full !mt-6" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Creating Account..." : "Create Staff Account"}
                </Button>
              </form>
            </Form>
          </CardContent>
           <CardFooter className="flex-col gap-4 p-6 pt-0">
             <div className="text-sm text-muted-foreground">
               Already have a staff account?{" "}
               <Link
                  href="/staff-login"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Login
                </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}


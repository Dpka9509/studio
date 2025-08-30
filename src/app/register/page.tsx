
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { UserPlus, Camera, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth, db, storage } from "@/lib/firebase";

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

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string(),
  profilePhoto: z.instanceof(File, { message: "Profile photo is required." }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function RegisterPage() {
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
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

  async function onSubmit(values: z.infer<typeof registerSchema>) {
    try {
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      // 2. Upload profile photo to Firebase Storage
      const photoRef = ref(storage, `profilePhotos/staff/${user.uid}/${values.profilePhoto.name}`);
      await uploadBytes(photoRef, values.profilePhoto);
      const photoURL = await getDownloadURL(photoRef);
      
      // 2.5 Update Auth Profile
      await updateProfile(user, {
          displayName: values.name,
          photoURL: photoURL
      });

      // 3. Save user info to Firestore with 'staff' role
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: values.name,
        email: values.email,
        photoURL: photoURL,
        role: "staff", // Assign staff role
        createdAt: serverTimestamp(),
      });

      toast({
        title: "Staff Account Created",
        description: "Your staff account has been successfully created.",
      });
      
      router.push("/admin");

    } catch (error: any) {
      console.error("Staff registration failed:", error);
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "An unexpected error occurred.",
      });
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md animate-in fade-in-0 duration-1000">
        <Card className="rounded-2xl shadow-2xl">
          <CardHeader className="space-y-4 text-center p-8">
            <div className="flex justify-center">
              <UserPlus className="h-16 w-16 text-primary" />
            </div>
            <CardTitle className="text-3xl font-headline">
              Staff Registration
            </CardTitle>
            <CardDescription>
              Create a new staff account for the safety network.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 space-y-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                 <FormField
                  control={form.control}
                  name="profilePhoto"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Profile Photo</FormLabel>
                      <div className="flex justify-center space-x-4 items-center">
                        <div className="relative">
                          <label htmlFor="profilePhoto-input">
                            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors">
                              {previewImage ? (
                                <Image
                                  src={previewImage}
                                  alt="Profile preview"
                                  width={96}
                                  height={96}
                                  className="rounded-full object-cover"
                                />
                              ) : (
                                <Camera className="h-10 w-10 text-muted-foreground" />
                              )}
                            </div>
                          </label>
                          <FormControl>
                            <Input
                              id="profilePhoto-input"
                              type="file"
                              className="hidden"
                              accept="image/*"
                              onChange={handlePhotoChange}
                              disabled={form.formState.isSubmitting}
                            />
                           </FormControl>
                        </div>
                         <FormDescription className="text-xs text-muted-foreground text-left flex-1">
                           Add a profile photo for identification.
                        </FormDescription>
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
                        <Input placeholder="John Doe" {...field} disabled={form.formState.isSubmitting} />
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
                      <FormLabel>Work Email</FormLabel>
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
                <Button type="submit" className="w-full !mt-8 text-lg h-12 font-bold" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Registering..." : "Register Staff"}
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-4 px-8 pb-8">
             <div className="text-center text-sm text-muted-foreground">
               Already have a staff account?{" "}
               <Link
                  href="/staff-login"
                  className="font-semibold text-primary-foreground underline hover:text-primary transition-colors"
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

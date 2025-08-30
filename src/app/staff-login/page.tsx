
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { doc, getDoc } from "firebase/firestore";
import { verifyStaffRole } from "@/ai/flows/verifyStaff";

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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuthState } from "react-firebase-hooks/auth";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }).min(1, "Email is required"),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

export default function StaffLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, loading] = useAuthState(auth);

  useEffect(() => {
    if (user) {
      const checkRole = async () => {
        try {
            const { isStaff } = await verifyStaffRole({ uid: user.uid });
            if (isStaff) {
              router.push("/admin");
            }
        } catch (error) {
            // User might not be staff, no need to show an error here on re-load
            console.error("Role check failed on load", error);
        }
      };
      checkRole();
    }
  }, [user, router]);


  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
     try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;
      
      const { isStaff } = await verifyStaffRole({ uid: user.uid });

      if (isStaff) {
         toast({
          title: "Staff Login Successful",
          description: "Welcome to the Staff Panel.",
        });
        // The useEffect will handle the redirect
      } else {
        await auth.signOut();
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: "This account does not have staff permissions.",
        });
      }
    } catch (error: any) {
      console.error("Staff Login failed:", error);
      // Check for specific Firestore permission error
      if (error.code === 'permission-denied' || (error.message && error.message.includes("Missing or insufficient permissions"))) {
         toast({
            variant: "destructive",
            title: "Permission Error",
            description: "Could not verify staff role. Please check your Firestore security rules in the Firebase Console.",
            duration: 9000,
         });
      } else {
        toast({
            variant: "destructive",
            title: "Login Failed",
            description: "Invalid credentials or user not found.",
        });
      }
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <Card className="shadow-lg bg-card text-card-foreground border-border">
          <CardHeader className="space-y-1 text-center p-6">
            <CardTitle className="text-2xl font-bold tracking-tight">
              Staff Login
            </CardTitle>
            <CardDescription>
              Enter your staff credentials to access the panel.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="your.email@example.com"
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
                        <Input
                          type="password"
                          placeholder="••••••••"
                          {...field}
                          disabled={form.formState.isSubmitting}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <Button type="submit" className="w-full !mt-6" variant="secondary" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Logging in..." : "Login"}
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex-col items-center gap-4 p-6 pt-0">
             <div className="text-sm text-muted-foreground">
                Don't have a staff account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-primary-foreground underline-offset-4 hover:underline"
                >
                  Register Here
                </Link>
            </div>
             <div className="text-sm">
               <Link
                  href="/"
                  className="text-sm text-muted-foreground underline-offset-4 hover:underline hover:text-primary-foreground"
                >
                  Are you a tourist? Login here
                </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}

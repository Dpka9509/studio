
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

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
import { useLocation } from "@/hooks/use-location";
import { useAuthState } from "react-firebase-hooks/auth";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { verifyStaff } from "@/ai/flows/verifyStaff";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }).min(1, "Email is required"),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

export default function LoginPage() {
  const router = useRouter();
  const [user, loading] = useAuthState(auth);
  const { requestPermission } = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    // This effect redirects already logged-in users.
    // We let the onSubmit handler manage redirection for new logins.
    if (user) {
      // Don't redirect immediately. Let onSubmit handle it.
      // A full implementation might check role here and redirect if session is still active.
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
      const loggedInUser = userCredential.user;

      toast({
        title: "Login Successful",
        description: "Welcome back! Verifying your role...",
      });
      
      // Verify user role
      const { isStaff } = await verifyStaff({ uid: loggedInUser.uid });

      if (isStaff) {
        router.push("/admin");
      } else {
        requestPermission();
        router.push("/home");
      }

    } catch (error: any) {
      console.error("Login failed:", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "An unexpected error occurred.",
      });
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
              Login
            </CardTitle>
            <CardDescription>
              Enter your credentials to access your account.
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
            <div className="text-sm">
               <Link
                  href="#"
                  className="text-sm text-muted-foreground underline-offset-4 hover:underline hover:text-primary-foreground"
                >
                  Forgot Password?
                </Link>
            </div>
             <div className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-primary-foreground underline-offset-4 hover:underline"
                >
                  Sign Up
                </Link>
            </div>
             <div className="text-sm text-muted-foreground">
                Are you a staff member?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-primary-foreground underline-offset-4 hover:underline"
                >
                  Create Staff Account
                </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}

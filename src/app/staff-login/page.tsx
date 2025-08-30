
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { verifyStaff } from "@/ai/flows/verifyStaff";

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
import { Loader2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(1, "Password is required"),
});

export default function StaffLoginPage() {
  const router = useRouter();
  const { toast } = useToast();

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

      // Verify the user's role immediately after login
      const { isStaff } = await verifyStaff({ uid: user.uid });

      if (isStaff) {
        toast({
          title: "Login Successful",
          description: "Redirecting to admin panel...",
        });
        router.push("/admin");
      } else {
        // If not staff, sign them out immediately and show an error.
        await signOut(auth);
        toast({
          variant: "destructive",
          title: "Access Denied",
          description: "This account does not have staff privileges.",
        });
      }
    } catch (error: any) {
      console.error("Login failed:", error);
      let description = "An unexpected error occurred.";
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
          description = "Invalid email or password."
      } else if (error.message) {
          description = error.message;
      }
      toast({
        variant: "destructive",
        title: "Login Failed",
        description,
      });
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <Card className="shadow-lg">
          <CardHeader className="space-y-1 text-center p-6">
            <CardTitle className="text-2xl font-bold tracking-tight">
              Staff Portal Login
            </CardTitle>
            <CardDescription>
              Enter your credentials to access the admin panel.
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
                 <Button type="submit" className="w-full !mt-6" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Login to Admin Panel"}
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex-col items-center gap-4 p-6 pt-0">
             <div className="text-sm text-muted-foreground">
                Not a staff member?{" "}
                <Link
                  href="/"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  User Login
                </Link>
            </div>
             <div className="text-sm text-muted-foreground">
                Need to create a staff account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Register Here
                </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}

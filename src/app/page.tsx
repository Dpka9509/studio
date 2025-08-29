"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { User } from "lucide-react";
import { useRouter } from "next/navigation";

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

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }).min(1, "Email is required"),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

export default function LoginPage() {
  const router = useRouter();
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(values: z.infer<typeof loginSchema>) {
    console.log("Login submitted with:", values);
    // In a real application, you'd make an API call here.
    router.push("/home");
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background px-4">
      <div className="w-full max-w-md animate-in fade-in-0 duration-1000">
        <Card className="rounded-2xl shadow-2xl">
          <CardHeader className="space-y-4 text-center p-8">
            <div className="flex justify-center">
              <User className="h-16 w-16 text-secondary" />
            </div>
            <CardTitle className="text-3xl font-headline">
              User Login
            </CardTitle>
            <CardDescription>
              Enter your credentials to access your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 space-y-6">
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
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <Button type="submit" className="w-full !mt-8 text-lg h-12 font-bold">
                  Login
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-4 px-8 pb-8">
            <div className="flex justify-between text-sm">
               <Link
                  href="#"
                  className="text-muted-foreground underline hover:text-primary transition-colors"
                >
                  Forgot Password?
                </Link>
                <Link
                  href="/register"
                  className="font-semibold text-primary underline"
                >
                  Register
                </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}

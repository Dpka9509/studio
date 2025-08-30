
"use client";

import Link from "next/link";
import { Home, User, Settings, BarChart, Bell, LogOut, Users, ShieldAlert } from "lucide-react";
import { usePathname, useRouter } from 'next/navigation';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState, createContext, useContext, ReactNode, useEffect } from "react";
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth } from "@/lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { Loader2 } from "lucide-react";
import { verifyStaff } from "@/ai/flows/verifyStaff";
import { signOut } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";


interface StaffInfo {
    name: string;
    photoURL: string;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, loading, error] = useAuthState(auth);
  const router = useRouter();
  const { toast } = useToast();
  const [isStaff, setIsStaff] = useState(false);
  const [staffInfo, setStaffInfo] = useState<StaffInfo | null>(null);
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const checkUserRole = async () => {
        if (loading) return;
        if (!user) {
            router.push("/staff-login");
            return;
        }

        // Wait until the user object has the UID populated
        if (!user.uid) {
            return;
        }

        try {
            const result = await verifyStaff({ uid: user.uid });
            if (result.isStaff) {
                setIsStaff(true);
                setStaffInfo({
                    name: result.name || "Staff Member",
                    photoURL: result.photoURL || "https://picsum.photos/100"
                });
            } else {
                toast({
                    title: "Access Denied",
                    description: "You do not have permission to view this page.",
                    variant: "destructive"
                });
                await signOut(auth);
                router.push("/staff-login");
            }
        } catch(e) {
            console.error("Verification failed", e);
             toast({
                title: "Authentication Error",
                description: "Could not verify your staff status.",
                variant: "destructive"
            });
            await signOut(auth);
            router.push("/staff-login");
        } finally {
            setIsVerifying(false);
        }
    };
    checkUserRole();
  }, [user, loading, router, toast]);
  
  if (isVerifying || loading) {
      return (
          <div className="flex h-screen items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin" />
              <p className="ml-4">Verifying credentials...</p>
          </div>
      );
  }

  if (!isStaff || !user) {
      return null;
  }
  
  return (
    <SidebarProvider>
    <div className="flex flex-col min-h-screen bg-background">
        <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
            <div className="container flex h-14 items-center gap-4">
                <SidebarTrigger className="md:hidden" />
                <div className="font-bold text-2xl">Admin Panel</div>
            </div>
            </header>
        <div className="flex flex-1">
        <Sidebar>
        <SidebarHeader>
        </SidebarHeader>
        <SidebarContent>
            <AdminSidebarContent staffInfo={staffInfo} />
        </SidebarContent>
        <SidebarFooter>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={async () => {
                        await signOut(auth);
                        router.push('/staff-login');
                    }} tooltip="Logout">
                        <LogOut />
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <Link href="/profile" className="w-full">
                    <SidebarMenuButton>
                    <Avatar className="size-8">
                        <AvatarImage src={staffInfo?.photoURL} />
                        <AvatarFallback>{staffInfo?.name?.charAt(0) ?? "S"}</AvatarFallback>
                    </Avatar>
                    </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarFooter>
        </Sidebar>
        <div className="md:ml-[var(--sidebar-width-icon)] flex-1 flex flex-col">
            <main className="flex-1 p-4">{children}</main>
        </div>
        </div>
    </div>
    </SidebarProvider>
  );
}


function AdminSidebarContent({ staffInfo }: { staffInfo: StaffInfo | null }) {
    const pathname = usePathname();

    const navItems = [
      { href: "/admin", icon: Home, label: "Dashboard" },
      { href: "/admin/users", icon: Users, label: "Users" },
      { href: "/admin/alerts", icon: ShieldAlert, label: "Alerts" },
      { href: "/admin/analytics", icon: BarChart, label: "Analytics" },
      { href: "/admin/notifications", icon: Bell, label: "Notifications" },
    ];
    
    return (
       <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.label}>
                <Link href={item.href} className="w-full">
                    <SidebarMenuButton isActive={pathname === item.href} tooltip={item.label}>
                        <item.icon />
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
    )
}



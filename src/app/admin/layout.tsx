
"use client";

import { useEffect, useState, ReactNode } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { doc, getDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Loader2, User, LogOut, LayoutDashboard, Bell, Settings, Home, Search, TriangleAlert, FileText, Users } from 'lucide-react';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const [isStaff, setIsStaff] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [notificationCount, setNotificationCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    const verifyRole = async () => {
      if (loading) return;
      if (!user) {
        router.replace('/home'); // Redirect to user login if not authenticated
        return;
      }

      try {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists() && userDoc.data().role === 'staff') {
          setIsStaff(true);
        } else {
          toast({
            variant: "destructive",
            title: "Access Denied",
            description: "You do not have permission to view this page.",
          });
          router.replace('/home'); // Redirect if not staff
        }
      } catch (error) {
        console.error("Error verifying staff role:", error);
        router.replace('/home'); // Redirect on error
      } finally {
        setIsVerifying(false);
      }
    };

    verifyRole();
  }, [user, loading, router, toast]);

  useEffect(() => {
    // Listen for unread notifications
    const notificationsCollection = collection(db, "notifications");
    const q = query(notificationsCollection, where("read", "==", false));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
        setNotificationCount(snapshot.size);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    toast({ title: "Logged Out" });
    router.push("/");
  };

  if (isVerifying) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
  }

  if (!isStaff) {
    return null; // Render nothing while redirecting
  }
  
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-muted/40">
        <Sidebar>
          <SidebarHeader className="p-4">
            <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-primary text-primary-foreground">
                    <TriangleAlert className="h-6 w-6"/>
                </div>
                <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                    <span className="font-semibold text-lg">Admin Panel</span>
                    <span className="text-sm text-muted-foreground">Staff Dashboard</span>
                </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
             <AdminSidebarMenu />
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
               <SidebarMenuItem>
                  <SidebarMenuButton onClick={handleLogout} className="w-full" tooltip="Logout">
                      <LogOut />
                      <span className="group-data-[collapsible=icon]:hidden">Logout</span>
                  </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                 <Link href="/profile" className="w-full">
                    <SidebarMenuButton>
                      <Avatar className="size-9">
                        <AvatarImage src={user?.photoURL ?? "https://picsum.photos/100"} />
                        <AvatarFallback>{user?.displayName?.charAt(0) ?? "A"}</AvatarFallback>
                      </Avatar>
                       <div className="flex flex-col items-start group-data-[collapsible=icon]:hidden">
                           <span className="font-semibold">{user?.displayName}</span>
                           <span className="text-sm text-muted-foreground">Staff Member</span>
                       </div>
                    </SidebarMenuButton>
                 </Link>
               </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <div className="flex flex-col flex-1 md:ml-[var(--sidebar-width-icon)]">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
            <h1 className="text-xl font-semibold">Dashboard</h1>
            <div className="relative ml-auto flex-1 md:grow-0">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search..."
                    className="w-full rounded-lg bg-muted pl-8 md:w-[200px] lg:w-[320px]"
                />
            </div>
            <Link href="/admin/notifications" className="relative">
                <Button variant="ghost" size="icon" className="rounded-full">
                    <Bell className="h-5 w-5" />
                    <span className="sr-only">Toggle notifications</span>
                </Button>
                {notificationCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full animate-pulse">
                        {notificationCount}
                    </span>
                )}
            </Link>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={user?.photoURL ?? "https://picsum.photos/100"} />
                            <AvatarFallback>{user?.displayName?.charAt(0) ?? 'A'}</AvatarFallback>
                        </Avatar>
                        <span className="sr-only">Toggle user menu</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Settings</DropdownMenuItem>
                    <DropdownMenuItem>Support</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </header>
        <main className="flex-1 p-4 sm:p-6 bg-background">
            {children}
        </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AdminSidebarMenu() {
    const pathname = usePathname();
    const navItems = [
      { href: "/home", icon: Home, label: "User Home" },
      { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/admin/incidents", icon: TriangleAlert, label: "Incidents" },
      { href: "/admin/reports", icon: FileText, label: "Reports" },
      { href: "/admin/users", icon: Users, label: "User Management" },
      { href: "/admin/notifications", icon: Bell, label: "Notifications" },
      { href: "/admin/settings", icon: Settings, label: "Settings" },
    ];
    
    return (
       <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.label}>
                <Link href={item.href} className="w-full">
                    <SidebarMenuButton isActive={pathname === item.href} tooltip={item.label}>
                        <item.icon />
                        <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
    )
}

    
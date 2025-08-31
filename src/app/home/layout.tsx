
"use client";

import Link from "next/link";
import { Home, User, Settings, Mic, TriangleAlert, Bell, Users, Clock, FileText, ShieldQuestion } from "lucide-react";
import { MdOutlineEmergencyShare, MdHistoryToggleOff } from "react-icons/md";
import { usePathname, useRouter } from 'next/navigation';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState, createContext, useContext, ReactNode, useEffect } from "react";
import VoiceAssistant from "@/components/VoiceAssistant";
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth, db } from "@/lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { useRiskZone } from "@/hooks/use-risk-zone";
import ZoneAlert from "@/components/ZoneAlert";
import { useInactivityWatcher } from "@/hooks/useInactivityWatcher";


interface AssistantContextType {
  isAssistantOpen: boolean;
  setIsAssistantOpen: (isOpen: boolean) => void;
}

const AssistantContext = createContext<AssistantContextType | undefined>(undefined);

export const useAssistant = () => {
  const context = useContext(AssistantContext);
  if (!context) {
    throw new Error("useAssistant must be used within an AssistantProvider");
  }
  return context;
};

const AssistantProvider = ({ children }: { children: ReactNode }) => {
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const { currentZone, zoneVisitId } = useRiskZone();
  const router = useRouter();

  // Initialize inactivity watcher
  useInactivityWatcher(() => {
    // Navigate to safety check page on inactivity
    router.push('/safety-check');
  });
  
  return (
    <AssistantContext.Provider value={{ isAssistantOpen, setIsAssistantOpen }}>
      {children}
      <VoiceAssistant isOpen={isAssistantOpen} onOpenChange={setIsAssistantOpen} />
      <ZoneAlert zone={currentZone} key={zoneVisitId} />
    </AssistantContext.Provider>
  );
};


export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, loading, error] = useAuthState(auth);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);
  
  if (loading) {
      return (
          <div className="flex h-screen items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin" />
          </div>
      );
  }

  if (!user) {
      return null;
  }
  
  return (
    <AssistantProvider>
      <SidebarProvider>
        <div className="flex flex-col min-h-screen bg-background">
            <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
                <div className="container flex h-14 items-center gap-4">
                  <SidebarTrigger className="md:hidden" />
                  <div className="font-bold text-2xl">Dashboard</div>
                   <div className="ml-auto">
                      <Link href="/emergency">
                          <Button variant="destructive" className="animate-pulse">
                              <TriangleAlert className="mr-2 h-4 w-4"/>
                              Emergency
                          </Button>
                      </Link>
                   </div>
                </div>
              </header>
          <div className="flex flex-1">
          <Sidebar>
            <SidebarHeader>
            </SidebarHeader>
            <SidebarContent>
              <HomeSidebarContent />
            </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                   <SidebarMenuItem>
                      <Link href="/profile" className="w-full">
                          <SidebarMenuButton tooltip="Settings">
                              <Settings />
                          </SidebarMenuButton>
                      </Link>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <Link href="/profile" className="w-full">
                      <SidebarMenuButton>
                        <Avatar className="size-8">
                          <AvatarImage src={user.photoURL ?? "https://picsum.photos/100"} />
                          <AvatarFallback>{user.displayName?.charAt(0) ?? "U"}</AvatarFallback>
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
    </AssistantProvider>
  );
}


function HomeSidebarContent() {
    const pathname = usePathname();
    const { setIsAssistantOpen } = useAssistant();
    const [user] = useAuthState(auth);
    const [unreadNotifications, setUnreadNotifications] = useState(false);

    useEffect(() => {
        if (!user) return;
        
        // This is a simplified listener. A real app might check notifications targeted to the user.
        // For this demo, we'll check the general `experiences` collection for new items.
        // A more robust way would be a dedicated `user_notifications` collection.
        const experiencesCollection = collection(db, "experiences");
        const q = query(experiencesCollection, where("createdAt", ">", new Date(Date.now() - 24*60*60*1000))); // Check for new experiences in the last 24h

        const unsubscribe = onSnapshot(q, (snapshot) => {
            // A simple check: if there are any new documents, show the dot.
            // This doesn't account for "read/unread" status.
            setUnreadNotifications(!snapshot.empty);
        });

        return () => unsubscribe();
    }, [user]);

    const navItems = [
      { href: "/home", icon: Home, label: "Dashboard" },
      { href: "/emergency", icon: MdOutlineEmergencyShare, label: "Emergency" },
      { href: "/add-experience", icon: FileText, label: "Add Experience" },
      { href: "/history", icon: MdHistoryToggleOff, label: "History" },
      { href: "/notifications", icon: Bell, label: "Notifications", hasBadge: unreadNotifications },
      { href: "/community", icon: Users, label: "Community" },
      { href: "/safety-check", icon: ShieldQuestion, label: "Safety Check" },
    ];
    
    return (
       <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.label}>
                <Link href={item.href} className="w-full">
                    <SidebarMenuButton isActive={pathname.startsWith(item.href)} tooltip={item.label}>
                        <div className="relative">
                            <item.icon />
                            {item.hasBadge && (
                                <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-600 ring-2 ring-background" />
                            )}
                        </div>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          ))}
            <SidebarMenuItem>
                <SidebarMenuButton onClick={() => setIsAssistantOpen(true)} tooltip="Voice Assistant">
                    <Mic />
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}

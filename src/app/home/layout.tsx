
"use client";

import Link from "next/link";
import { Home, User, Settings, Mic, TriangleAlert, Bell, Users, Clock, ShieldAlert, FileText } from "lucide-react";
import { MdOutlineEmergencyShare, MdHistoryToggleOff } from "react-icons/md";
import { usePathname } from 'next/navigation';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState, createContext, useContext, ReactNode } from "react";
import VoiceAssistant from "@/components/VoiceAssistant";
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
  return (
    <AssistantContext.Provider value={{ isAssistantOpen, setIsAssistantOpen }}>
      {children}
      <VoiceAssistant isOpen={isAssistantOpen} onOpenChange={setIsAssistantOpen} />
    </AssistantContext.Provider>
  );
};


export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  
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
                          <AvatarImage src="https://picsum.photos/100" />
                          <AvatarFallback>U</AvatarFallback>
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

    const navItems = [
      { href: "/home", icon: Home, label: "Dashboard" },
      { href: "/emergency", icon: MdOutlineEmergencyShare, label: "Emergency" },
      { href: "/history", icon: MdHistoryToggleOff, label: "History" },
      { href: "/notifications", icon: Bell, label: "Notifications" },
      { href: "/community", icon: Users, label: "Community" },
      { href: "/admin", icon: ShieldAlert, label: "Staff Panel" },
      { href: "/incidents", icon: TriangleAlert, label: "Incidents" },
      { href: "/report", icon: FileText, label: "Report" },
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
            <SidebarMenuItem>
                <SidebarMenuButton onClick={() => setIsAssistantOpen(true)} tooltip="Voice Assistant">
                    <Mic />
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}

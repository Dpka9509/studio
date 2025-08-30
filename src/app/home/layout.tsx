
"use client";

import Link from "next/link";
import { Home, User, ShieldAlert, Settings, Mic, TriangleAlert, Bell, MessageSquare, Users, Clock } from "lucide-react";
import { usePathname } from 'next/navigation';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import VoiceAssistant from "@/components/VoiceAssistant";
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  const navItems = [
    { href: "/home", icon: Home, label: "Dashboard" },
    { href: "/incidents", icon: TriangleAlert, label: "Incidents" },
    { href: "/history", icon: Clock, label: "History" },
    { href: "/teams", icon: Users, label: "Teams" },
    { href: "/notifications", icon: Bell, label: "Notifications" },
    { href: "/messages", icon: MessageSquare, label: "Messages" },
  ];

  return (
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
             <Link href="/home" className="flex items-center gap-2 font-bold text-lg p-2">
                <div className="bg-blue-600 p-2 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-white"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                </div>
              <span className="group-data-[collapsible=icon]:hidden">Rapid Reach</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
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
        <VoiceAssistant isOpen={isAssistantOpen} onOpenChange={setIsAssistantOpen} />
      </div>
    </SidebarProvider>
  );
}

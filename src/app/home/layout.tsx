
"use client";

import Link from "next/link";
import { Home, User, ShieldAlert, Settings, Mic, TriangleAlert } from "lucide-react";
import { usePathname } from 'next/navigation';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import VoiceAssistant from "@/components/VoiceAssistant";
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarInset } from "@/components/ui/sidebar";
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
    { href: "/profile", icon: User, label: "Profile" },
    { href: "/report", icon: ShieldAlert, label: "Report" },
  ];

  return (
    <SidebarProvider>
      <div className="flex flex-col min-h-screen bg-background">
        <Sidebar>
          <SidebarHeader>
             <Link href="/home" className="flex items-center gap-2 font-bold text-lg p-2">
              <ShieldAlert className="h-6 w-6 text-destructive" />
              <span className="group-data-[collapsible=icon]:hidden">Safe Passage</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                    <Link href={item.href} className="w-full">
                        <SidebarMenuButton isActive={pathname === item.href} tooltip={item.label}>
                            <item.icon />
                            <span>{item.label}</span>
                        </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
              ))}
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => setIsAssistantOpen(true)} tooltip="Voice Assistant">
                        <Mic />
                        <span>Voice Assistant</span>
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
                             <span>Settings</span>
                        </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Link href="/profile" className="w-full">
                    <SidebarMenuButton size="lg">
                      <Avatar className="size-8">
                        <AvatarImage src="https://picsum.photos/100" />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col text-left">
                        <span className="font-semibold text-sm">John Doe</span>
                        <span className="text-xs text-muted-foreground">john.doe@example.com</span>
                      </div>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
            <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none md:border-none">
              <div className="container flex h-14 items-center gap-4">
                <SidebarTrigger className="md:hidden" />
                <div className="hidden md:block font-bold text-2xl">Dashboard</div>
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
            <main className="flex-1 p-4 md:p-6">{children}</main>
        </SidebarInset>
        <VoiceAssistant isOpen={isAssistantOpen} onOpenChange={setIsAssistantOpen} />
      </div>
    </SidebarProvider>
  );
}

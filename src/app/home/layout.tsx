
"use client";

import Link from "next/link";
import { Home, User, ShieldAlert, Settings, Mic } from "lucide-react";
import { usePathname } from 'next/navigation';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import VoiceAssistant from "@/components/VoiceAssistant";
import { LocationProvider } from "@/hooks/use-location";

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  const navItems = [
    { href: "/home", icon: Home, label: "Home" },
    { href: "/emergency", icon: ShieldAlert, label: "Emergency" },
    { type: "button", icon: Mic, label: "Assistant", onClick: () => setIsAssistantOpen(true) },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <LocationProvider>
      <div className="flex flex-col min-h-screen bg-background">
        <header className="sticky top-0 z-40 w-full border-b bg-background">
          <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
            <Link href="/home" className="flex items-center gap-2 font-bold">
              <ShieldAlert className="h-6 w-6 text-destructive" />
              <span className="">Safe Passage</span>
            </Link>
            <div className="flex flex-1 items-center justify-end space-x-4">
              <nav className="flex items-center space-x-1">
                <Link href="/profile">
                  <Button variant="ghost" size="icon">
                    <Settings className="h-5 w-5" />
                    <span className="sr-only">Settings</span>
                  </Button>
                </Link>
              </nav>
            </div>
          </div>
        </header>
        <main className="flex-1 pb-20">{children}</main>
        <footer className="fixed bottom-0 left-0 right-0 z-50">
          <div className="relative max-w-lg mx-auto">
            <nav className="relative grid grid-cols-4 items-center h-16 bg-background/95 backdrop-blur-sm border-t">
              {navItems.map((item) => {
                if (item.type === 'button') {
                  return (
                    <button
                      key={item.label}
                      onClick={item.onClick}
                      className="flex flex-col items-center justify-center w-full h-full transition-colors text-muted-foreground hover:text-foreground"
                    >
                      <item.icon className="h-6 w-6 mb-1" />
                      <span className="text-xs">{item.label}</span>
                    </button>
                  )
                }
                return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center w-full h-full transition-colors",
                    pathname === item.href
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className="h-6 w-6 mb-1" />
                  <span className="text-xs">{item.label}</span>
                </Link>
              )})}
            </nav>
          </div>
        </footer>
        <VoiceAssistant isOpen={isAssistantOpen} onOpenChange={setIsAssistantOpen} />
      </div>
    </LocationProvider>
  );
}

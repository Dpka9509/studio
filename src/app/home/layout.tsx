"use client";

import Link from "next/link";
import { Home, User, ShieldAlert, FileText } from "lucide-react";
import { usePathname } from 'next/navigation';
import { cn } from "@/lib/utils";

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { href: "/home", icon: Home, label: "Home" },
    { href: "/report", icon: FileText, label: "Report" },
    { href: "/emergency", icon: ShieldAlert, label: "Emergency" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 pb-20 bg-muted/20">{children}</main>
      <footer className="fixed bottom-0 left-0 right-0 bg-background border-t">
        <nav className="grid grid-cols-4 items-center h-16">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full transition-colors",
                pathname === item.href
                  ? "text-primary"
                  : "text-muted-foreground hover:text-primary"
              )}
            >
              <item.icon className="h-6 w-6" />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}

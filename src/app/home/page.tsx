"use client";

import { Shield, UserCircle, Map, FileText, LifeBuoy } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="flex flex-col h-full w-full">
      <header className="flex justify-between items-center p-4 border-b">
        <Shield className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-bold">Safe Passage</h1>
        <Link href="/profile">
          <UserCircle className="h-8 w-8 text-muted-foreground hover:text-primary" />
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 space-y-12">
        <div className="relative flex items-center justify-center">
          <Link href="/emergency">
            <Button
              variant="destructive"
              className="relative w-52 h-52 rounded-full shadow-2xl bg-red-600 hover:bg-red-700 text-white text-3xl font-bold
                       animate-pulse-strong"
            >
              <div className="absolute inset-0 rounded-full bg-red-600/50 animate-ping-slow"></div>
              PANIC
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
          <ActionButton icon={Map} label="Nearby Police" />
          <ActionButton 
            icon={FileText} 
            label="Report Incident" 
            onClick={() => router.push('/report')}
          />
          <ActionButton icon={LifeBuoy} label="Safety Tips" />
        </div>
      </main>

      <style jsx>{`
        @keyframes pulse-strong {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 20px 30px rgba(220, 38, 38, 0);
          }
        }
        .animate-pulse-strong {
          animation: pulse-strong 2s infinite;
        }

         @keyframes ping-slow {
          75%, 100% {
            transform: scale(1.8);
            opacity: 0;
          }
        }
        .animate-ping-slow {
          animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick }: { icon: React.ElementType, label: string, onClick?: () => void }) {
  return (
    <Button variant="outline" className="flex flex-col items-center justify-center h-24 space-y-2 rounded-lg shadow-md" onClick={onClick}>
      <Icon className="h-8 w-8 text-secondary" />
      <span className="text-xs text-center">{label}</span>
    </Button>
  );
}

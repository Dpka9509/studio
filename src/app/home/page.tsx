
"use client";

import { Mic, Phone, ShieldAlert, FileText, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] bg-background p-4">
      <div className="grid grid-cols-3 grid-rows-3 gap-8 w-full max-w-xs aspect-square">
        
        {/* Empty cells for diamond shape */}
        <div className="col-start-1 row-start-1"></div>
        <div className="col-start-3 row-start-1"></div>
        <div className="col-start-1 row-start-3"></div>
        <div className="col-start-3 row-start-3"></div>
        
        {/* Top Button: Report */}
        <div className="col-start-2 row-start-1 flex flex-col items-center justify-center">
            <ActionButton 
                icon={FileText} 
                label="Report"
                onClick={() => router.push('/add-experience')}
                aria-label="Report an experience"
            />
        </div>

        {/* Left Button: Microphone */}
        <div className="col-start-1 row-start-2 flex flex-col items-center justify-center">
            <ActionButton 
                icon={Mic} 
                label="Assistant"
                aria-label="Use voice assistant"
            />
        </div>

        {/* Center Button: Active */}
        <div className="col-start-2 row-start-2 flex items-center justify-center">
             <button
                className={cn(
                    "flex flex-col items-center justify-center w-32 h-32 rounded-full text-white font-bold shadow-lg transition-transform hover:scale-105",
                    "bg-gradient-to-br from-orange-500 to-red-600 hover:from-orange-500 hover:to-red-500 shadow-orange-500/30"
                )}
                aria-label="Activate safety mode"
             >
                <Play className="w-10 h-10 mb-1" />
                <span className="text-lg tracking-wider">ACTIVE</span>
             </button>
        </div>

        {/* Right Button: Calling */}
        <div className="col-start-3 row-start-2 flex flex-col items-center justify-center">
            <ActionButton 
                icon={Phone} 
                label="Call"
                onClick={() => window.location.href = 'tel:112'}
                aria-label="Make an emergency call"
            />
        </div>

        {/* Bottom Button: Panic */}
        <div className="col-start-2 row-start-3 flex flex-col items-center justify-center">
            <ActionButton 
                icon={ShieldAlert} 
                label="Panic"
                onClick={() => router.push('/emergency')}
                aria-label="Activate panic button"
            />
        </div>

      </div>
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick, ...props }: { icon: React.ElementType, label: string, onClick?: () => void, 'aria-label': string }) {
  return (
    <button
        onClick={onClick}
        className="flex flex-col items-center justify-center space-y-2 text-center w-24 h-24 group"
        {...props}
    >
      <div className="flex items-center justify-center w-16 h-16 bg-secondary text-secondary-foreground rounded-full shadow-md transition-all duration-300 group-hover:scale-105 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-lg">
        <Icon className="h-8 w-8" />
      </div>
      <span className="text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground">{label}</span>
    </button>
  );
}

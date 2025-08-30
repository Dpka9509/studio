"use client";

import { FileText, LifeBuoy, Shield } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="container max-w-4xl py-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
          Welcome, stay safe!
        </h1>
        <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mt-4">
          Your safety is our priority. Access emergency services and report incidents with one tap.
        </p>
      </div>

      <Card className="w-full max-w-md mx-auto mb-12 shadow-2xl bg-gradient-to-br from-red-500 to-red-700 text-destructive-foreground">
        <CardContent className="p-8 flex flex-col items-center justify-center text-center">
           <Link href="/emergency">
            <Button
              variant="destructive"
              className="relative w-48 h-48 rounded-full shadow-2xl bg-red-600 hover:bg-red-500 text-white text-3xl font-bold
                         border-8 border-white/50
                         animate-pulse-strong"
            >
              <div className="absolute inset-0 rounded-full bg-red-600/50 animate-ping-slow"></div>
              PANIC
            </Button>
          </Link>
           <p className="mt-6 font-semibold">In case of emergency, press the button above.</p>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <ActionCard
          icon={FileText}
          title="Report Incident"
          description="File a report for an incident you witnessed or experienced."
          onClick={() => router.push('/report')}
        />
        <ActionCard
          icon={Shield}
          title="Nearby Police"
          description="Find police stations near your current location."
          onClick={() => router.push('/nearby-police')}
        />
        <ActionCard
          icon={LifeBuoy}
          title="Safety Tips"
          description="Get useful tips to stay safe during your travels."
          onClick={() => router.push('/safety-tips')}
        />
      </div>

       <style jsx>{`
        @keyframes pulse-strong {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.4);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 20px 30px rgba(255, 255, 255, 0);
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
          animation: ping-slow 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}

function ActionCard({ icon: Icon, title, description, onClick }: { icon: React.ElementType, title: string, description: string, onClick?: () => void }) {
  return (
    <Card className="text-center card-hover cursor-pointer" onClick={onClick}>
      <CardHeader>
        <div className="mx-auto bg-secondary rounded-full p-3 w-fit mb-2">
            <Icon className="h-8 w-8 text-secondary-foreground" />
        </div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">{description}</p>
      </CardContent>
    </Card>
  );
}

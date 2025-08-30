
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Hourglass, Check, PhoneCall, TriangleAlert, ShieldQuestion } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

export default function SafetyCheckPage() {
    const router = useRouter();
    const { toast } = useToast();

    const handleAllGood = () => {
        toast({
            title: "Glad to hear it!",
            description: "Your safety check has been dismissed. Stay safe!",
        });
        router.push("/home");
    };

    const handleEmergencyCall = () => {
        // This will attempt to dial the number on a mobile device
        window.location.href = "tel:112";
    };

    const handleSendAlert = () => {
        router.push("/emergency");
    };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md text-center shadow-2xl border-yellow-500/50">
        <CardHeader className="p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/10 mb-4 animate-pulse">
                <ShieldQuestion className="h-10 w-10 text-yellow-500" />
            </div>
          <CardTitle className="text-2xl font-bold">Safety Check 🚨</CardTitle>
          <CardDescription>
            We noticed you’ve been still for a while. Are you okay?
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 pt-0">
          <div className="flex flex-col gap-4">
            <Button size="lg" className="h-14 bg-green-600 hover:bg-green-700 text-white" onClick={handleAllGood}>
              <Check className="mr-2 h-6 w-6" />
              All Good
            </Button>
            <Button size="lg" variant="outline" className="h-14" onClick={handleEmergencyCall}>
              <PhoneCall className="mr-2 h-6 w-6" />
              Emergency Call
            </Button>
            <Button size="lg" variant="destructive" className="h-14" onClick={handleSendAlert}>
              <TriangleAlert className="mr-2 h-6 w-6" />
              Send Alert
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

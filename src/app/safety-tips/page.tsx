
"use client";

import { LifeBuoy, ShieldCheck, MapPin, MessageCircle, AlertTriangle, Sun, Moon } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const safetyTips = [
  {
    icon: AlertTriangle,
    title: "Be Aware of Your Surroundings",
    content: "Always pay attention to what is happening around you. Avoid distractions like being engrossed in your phone, especially in crowded or unfamiliar places.",
  },
  {
    icon: MapPin,
    title: "Know Your Location",
    content: "Familiarize yourself with the area you are in. Have a general idea of the layout, main streets, and public transport options. Keep your hotel or accommodation address handy.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Your Valuables",
    content: "Keep your wallet, passport, and other important documents in a secure place. Avoid carrying large amounts of cash. Use a money belt or a secure bag.",
  },
  {
    icon: MessageCircle,
    title: "Learn a Few Local Phrases",
    content: "Knowing basic phrases like 'Hello', 'Thank you', and 'Help' in the local language can be very useful in case of an emergency.",
  },
    {
    icon: Sun,
    title: "Daytime Exploration",
    content: "Whenever possible, explore new areas during the daytime. Well-lit and populated areas are generally safer. If you must go out at night, stick to busy streets.",
  },
  {
    icon: Moon,
    title: "Night Safety",
    content: "Avoid walking alone at night, especially in poorly lit or deserted areas. Use reputable taxi services or ride-sharing apps instead of unmarked cabs.",
  },
];

export default function SafetyTipsPage() {
  return (
    <div className="container max-w-3xl py-12">
      <div className="text-center mb-12">
        <LifeBuoy className="mx-auto h-12 w-12 text-primary" />
        <h1 className="text-4xl font-bold tracking-tighter mt-4">
          Travel Safety Tips
        </h1>
        <p className="text-muted-foreground md:text-xl/relaxed mt-4 max-w-2xl mx-auto">
          Your safety is our priority. Here are some essential tips to help you stay safe and enjoy your travels.
        </p>
      </div>

      <Accordion type="single" collapsible className="w-full">
        {safetyTips.map((tip, index) => (
          <AccordionItem value={`item-${index}`} key={index}>
            <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                <div className="flex items-center gap-4">
                    <tip.icon className="h-6 w-6 text-primary" />
                    <span>{tip.title}</span>
                </div>
            </AccordionTrigger>
            <AccordionContent className="text-base text-muted-foreground pl-12">
              {tip.content}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

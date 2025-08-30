
import type {Metadata} from 'next';
import { Inter } from "next/font/google";
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';
import { LocationProvider } from '@/hooks/use-location';

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: 'Safe Passage',
  description: 'Your personal safety companion.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body 
        className={cn(
          "font-sans antialiased",
          inter.variable
        )}
        suppressHydrationWarning={true}
      >
        <LocationProvider>
          {children}
        </LocationProvider>
        <Toaster />
      </body>
    </html>
  );
}

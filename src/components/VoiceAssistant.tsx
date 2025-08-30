"use client";

import { useState, useRef, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Languages, Loader2, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { translate, TranslateOutput } from "@/ai/flows/translator";

type VoiceAssistantProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

type AssistantState = "idle" | "recording" | "processing" | "speaking";

const languages = [
    { value: "en", label: "English" },
    { value: "hi", label: "Hindi" },
    { value: "es", label: "Spanish" },
    { value: "fr", label: "French" },
    { value: "de", label: "German" },
    { value: "it", label: "Italian" },
    { value: "pt", label: "Portuguese" },
    { value: "ja", label: "Japanese" },
    { value: "ko", label: "Korean" },
    { value: "zh", label: "Mandarin" },
];

export default function VoiceAssistant({ isOpen, onOpenChange }: VoiceAssistantProps) {
  const [state, setState] = useState<AssistantState>("idle");
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState<TranslateOutput | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any | null>(null); // For SpeechRecognition

  useEffect(() => {
    // Initialize SpeechRecognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US'; // This can be changed dynamically

      recognitionRef.current.onresult = (event: any) => {
        const spokenText = event.results[0][0].transcript;
        setTranscript(spokenText);
        handleTranslation(spokenText);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setState("idle");
      };
      
      recognitionRef.current.onend = () => {
         if (state === 'recording') {
            setState("processing");
         }
      };

    }
  }, [state]);

  const handleRecord = () => {
    if (state === "idle") {
      if (recognitionRef.current) {
        setState("recording");
        setTranscript("");
        setResponse(null);
        recognitionRef.current.start();
      } else {
        alert("Speech recognition not supported in this browser.");
      }
    } else if (state === "recording") {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setState("processing");
    }
  };

  const handleTranslation = async (text: string) => {
    setState("processing");
    try {
        const langLabel = languages.find(l => l.value === selectedLanguage)?.label || "English";
        const result = await translate({ query: text, targetLanguage: langLabel });
        setResponse(result);
        setState("speaking");
        
        if (result.audio) {
            const audio = new Audio(result.audio);
            audioRef.current = audio;
            audio.play();
            audio.onended = () => {
                setState("idle");
            };
        } else {
            setState("idle");
        }

    } catch (error) {
        console.error("Translation failed", error);
        setState("idle");
    }
  }


  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[90vh] flex flex-col">
        <SheetHeader>
          <SheetTitle>Voice Assistant</SheetTitle>
          <SheetDescription>
            Ask a question in your language, and I will translate and speak the response.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 py-4 space-y-4 overflow-y-auto px-2">
            {transcript && (
                <div className="bg-muted p-3 rounded-lg">
                    <p className="font-semibold text-sm">You said:</p>
                    <p>{transcript}</p>
                </div>
            )}
            {response?.translation && (
                 <div className="bg-primary/20 p-3 rounded-lg">
                    <p className="font-semibold text-sm">Translated response:</p>
                    <p className="text-lg">{response.translation}</p>
                </div>
            )}
        </div>
        
        <SheetFooter className="flex-col sm:flex-col items-center gap-4 pt-4 border-t">
           <div className="w-full max-w-xs">
             <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="w-full">
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4" />
                    <SelectValue placeholder="Select language" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
           </div>

          <div className="flex items-center justify-center">
            <Button 
                onClick={handleRecord}
                size="lg"
                className={cn(
                    "w-20 h-20 rounded-full text-white shadow-lg transition-all duration-300",
                    state === 'recording' ? 'bg-red-600 hover:bg-red-700 animate-pulse' : 'bg-primary hover:bg-primary/90',
                    state === 'processing' && 'bg-yellow-500'
                )}
                disabled={state === 'processing' || state === 'speaking'}
            >
              {state === 'idle' && <Mic className="w-8 h-8" />}
              {state === 'recording' && <MicOff className="w-8 h-8" />}
              {state === 'processing' && <Loader2 className="w-8 h-8 animate-spin" />}
              {state === 'speaking' && <Play className="w-8 h-8" />}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground h-5">
              {state === 'idle' && "Tap to speak"}
              {state === 'recording' && "Recording... Tap to stop."}
              {state === 'processing' && "Translating..."}
              {state === 'speaking' && "Here is the response..."}
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

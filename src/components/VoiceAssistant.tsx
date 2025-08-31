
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
import { Mic, MicOff, Languages, Loader2, Play, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { chitchat, ChitChatOutput } from "@/ai/flows/chitchat";
import { useToast } from "@/hooks/use-toast";

type VoiceAssistantProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

type AssistantState = "idle" | "recording" | "processing" | "speaking" | "error";

const languages = [
    { value: "en-US", label: "English" },
    { value: "hi-IN", label: "Hindi" },
    { value: "es-ES", label: "Spanish" },
    { value: "fr-FR", label: "French" },
    { value: "de-DE", label: "German" },
    { value: "it-IT", label: "Italian" },
    { value: "pt-BR", label: "Portuguese" },
    { value: "ja-JP", label: "Japanese" },
    { value: "ko-KR", label: "Korean" },
    { value: "zh-CN", label: "Mandarin" },
];

export default function VoiceAssistant({ isOpen, onOpenChange }: VoiceAssistantProps) {
  const [state, setState] = useState<AssistantState>("idle");
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState<ChitChatOutput | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const { toast } = useToast();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any | null>(null); // For SpeechRecognition
  const stateRef = useRef(state); // Ref to track state inside callbacks

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      recognition.onresult = (event: any) => {
        const spokenText = event.results[0][0].transcript;
        if (spokenText) {
          setTranscript(spokenText);
          handleConversation(spokenText);
        } else {
            // This can happen if recognition ends without a clear result
            setState("idle");
        }
      };

      recognition.onerror = (event: any) => {
        setState("error");
      };
      
      recognition.onend = () => {
        // Only move to processing if we were actively recording and haven't transitioned to another state.
        if (stateRef.current === 'recording') {
            setState("processing");
        }
      };

      recognitionRef.current = recognition;

    }
  }, [toast]);
  
  useEffect(() => {
    if (!isOpen) {
        // Reset state when sheet is closed
        setState("idle");
        setTranscript("");
        setResponse(null);
        if (recognitionRef.current && stateRef.current === "recording") {
            recognitionRef.current.abort();
        }
    }
  }, [isOpen]);

  useEffect(() => {
    if (recognitionRef.current) {
        recognitionRef.current.lang = selectedLanguage;
    }
  }, [selectedLanguage]);

  const handleRecord = () => {
    if (state === "idle" || state === "error") {
      if (recognitionRef.current) {
        setState("recording");
        setTranscript("");
        setResponse(null);
        try {
            recognitionRef.current.start();
        } catch(e) {
            console.error("Could not start recognition", e)
            toast({
              variant: "destructive",
              title: "Could not start microphone",
              description: "Another app might be using it, or permissions are blocked."
            });
            setState('error');
        }
      } else {
        toast({
            title: "Unsupported Browser",
            description: "Speech recognition is not supported in this browser.",
        });
        setState("error");
      }
    } else if (state === "recording") {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      // The onend handler will now correctly set the state to "processing".
    }
  };

  const handleConversation = async (text: string) => {
    setState("processing");
    try {
        const langLabel = languages.find(l => l.value === selectedLanguage)?.label || "English";
        const result = await chitchat({ query: text, language: langLabel });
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
        console.error("Conversation failed", error);
        setState("error");
    }
  }


  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[90vh] flex flex-col">
        <SheetHeader>
          <SheetTitle>Voice Assistant</SheetTitle>
          <SheetDescription>
            Ask a question in your language, and I will respond.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 py-4 space-y-4 overflow-y-auto px-2">
            {transcript && (
                <div className="bg-muted p-3 rounded-lg">
                    <p className="font-semibold text-sm">You said:</p>
                    <p>{transcript}</p>
                </div>
            )}
            {response?.response && (
                 <div className="bg-primary/20 p-3 rounded-lg">
                    <p className="font-semibold text-sm">Assistant says:</p>
                    <p className="text-lg">{response.response}</p>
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
                    state === 'recording' && 'bg-red-600 hover:bg-red-700 animate-pulse',
                    (state === 'idle' || state === 'speaking') && 'bg-primary hover:bg-primary/90',
                    state === 'processing' && 'bg-yellow-500',
                    state === 'error' && 'bg-destructive hover:bg-destructive/90'
                )}
                disabled={state === 'processing' || state === 'speaking'}
            >
              {(state === 'idle' || state === 'error') && <Mic className="w-8 h-8" />}
              {state === 'recording' && <MicOff className="w-8 h-8" />}
              {state === 'processing' && <Loader2 className="w-8 h-8 animate-spin" />}
              {state === 'speaking' && <Play className="w-8 h-8" />}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground h-5 text-center">
              {state === 'idle' && "Tap to speak"}
              {state === 'recording' && "Recording... Tap to stop."}
              {state === 'processing' && "Thinking..."}
              {state === 'speaking' && "Here is the response..."}
              {state === 'error' && (
                <span className="text-destructive font-medium flex items-center justify-center gap-1.5">
                    <AlertTriangle className="w-4 h-4"/>
                    Could not start. Check mic permissions & connection.
                </span>
              )}
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}


"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { Search, Send, User } from "lucide-react"

const conversations = [
  {
    id: 1,
    name: "John Doe",
    lastMessage: "Thank you for the quick response!",
    timestamp: "10:40 AM",
    avatarUrl: "https://picsum.photos/100?random=10",
    unread: 0,
    active: true,
  },
  {
    id: 2,
    name: "Jane Smith",
    lastMessage: "I have another question about the map.",
    timestamp: "9:15 AM",
    avatarUrl: "https://picsum.photos/100?random=11",
    unread: 2,
    active: false,
  },
  {
    id: 3,
    name: "Carlos Garcia",
    lastMessage: "Okay, sounds good.",
    timestamp: "Yesterday",
    avatarUrl: "https://picsum.photos/100?random=12",
    unread: 0,
    active: false,
  },
]

const messages = [
  { from: "user", text: "I need help with a report I filed." },
  { from: "staff", text: "Of course, what is the report ID?" },
  { from: "user", text: "It's REP-012." },
  { from: "staff", text: "Thank you. I see the report here. It is currently marked as 'New'. I will escalate it to the team now." },
  { from: "user", text: "Thank you for the quick response!" },
]

export default function MessagesPage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] h-[calc(100vh-10rem)] gap-4">
      <Card>
        <CardHeader className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search conversations..." className="pl-8" />
          </div>
        </CardHeader>
        <ScrollArea className="h-[calc(100%-6rem)]">
          <CardContent className="p-0">
            {conversations.map(convo => (
              <div key={convo.id} className={cn("flex items-start gap-4 p-4 border-b cursor-pointer hover:bg-muted/50", convo.active && "bg-muted")}>
                <Avatar>
                  <AvatarImage src={convo.avatarUrl} />
                  <AvatarFallback><User /></AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <p className="font-semibold">{convo.name}</p>
                    <p className="text-xs text-muted-foreground">{convo.timestamp}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-muted-foreground truncate">{convo.lastMessage}</p>
                    {convo.unread > 0 && <span className="text-xs bg-primary text-primary-foreground rounded-full h-5 w-5 flex items-center justify-center">{convo.unread}</span>}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </ScrollArea>
      </Card>
      <Card className="flex flex-col">
        <CardHeader className="border-b flex-row items-center gap-4 p-4">
           <Avatar>
              <AvatarImage src="https://picsum.photos/100?random=10" />
              <AvatarFallback><User /></AvatarFallback>
            </Avatar>
          <CardTitle>John Doe</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-6 space-y-4 overflow-y-auto">
            {messages.map((msg, i) => (
                <div key={i} className={cn("flex items-end gap-2", msg.from === 'staff' ? "justify-end" : "justify-start")}>
                    {msg.from === "user" && <Avatar className="w-8 h-8"><AvatarImage src="https://picsum.photos/100?random=10" /><AvatarFallback>U</AvatarFallback></Avatar>}
                    <div className={cn("max-w-xs md:max-w-md p-3 rounded-lg", msg.from === 'staff' ? "bg-primary text-primary-foreground rounded-br-none" : "bg-muted rounded-bl-none")}>
                        <p>{msg.text}</p>
                    </div>
                     {msg.from === "staff" && <Avatar className="w-8 h-8"><AvatarImage src="https://picsum.photos/100" /><AvatarFallback>S</AvatarFallback></Avatar>}
                </div>
            ))}
        </CardContent>
        <div className="p-4 border-t">
          <div className="relative">
            <Input placeholder="Type a message..." className="pr-16" />
            <Button size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-8">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

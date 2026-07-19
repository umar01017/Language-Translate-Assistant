"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Wifi, WifiOff, Users } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGES } from "@/lib/constants";
import { useConversationWebSocket } from "@/hooks/use-conversation-ws";

export default function ConversationPage() {
  const [roomId] = useState(() => `room-${Date.now()}`);
  const [speaker, setSpeaker] = useState<"A" | "B">("A");
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("es");
  const [inputText, setInputText] = useState("");
  const { messages, connected, sendMessage } = useConversationWebSocket(roomId);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(inputText, sourceLang, targetLang, speaker);
    setInputText("");
  };

  const langName = (code: string) => LANGUAGES.find((l) => l.code === code)?.name || code;

  return (
    <DashboardShell title="AI Conversation Mode" subtitle="Real-time bilingual communication between two speakers">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${connected ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
            {connected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            {connected ? "Connected" : "Connecting..."}
          </div>
          <span className="text-sm text-muted-foreground">Room: {roomId}</span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Select value={speaker} onValueChange={(v) => setSpeaker(v as "A" | "B")}>
            <SelectTrigger aria-label="Speaker">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="A">Speaker A</SelectItem>
              <SelectItem value="B">Speaker B</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sourceLang} onValueChange={setSourceLang}>
            <SelectTrigger aria-label="Your language">
              <SelectValue placeholder="Your language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.filter((l) => l.code !== "auto").map((l) => (
                <SelectItem key={l.code} value={l.code}>{l.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={targetLang} onValueChange={setTargetLang}>
            <SelectTrigger aria-label="Partner language">
              <SelectValue placeholder="Partner language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.filter((l) => l.code !== "auto").map((l) => (
                <SelectItem key={l.code} value={l.code}>{l.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Card className="min-h-[400px] flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="w-5 h-5" /> Live Conversation
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto max-h-[400px] mb-4" role="log" aria-live="polite">
              {messages.length === 0 ? (
                <p className="text-center text-muted-foreground py-12">Start a conversation by typing a message below</p>
              ) : (
                messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: msg.speaker === "A" ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${msg.original?.speaker === "A" ? "justify-start" : "justify-end"}`}
                  >
                    <div className={`max-w-[70%] p-4 rounded-2xl ${
                      msg.original?.speaker === "A"
                        ? "bg-violet-500/10 border border-violet-500/20"
                        : "bg-indigo-500/10 border border-indigo-500/20"
                    }`}>
                      <p className="text-xs text-muted-foreground mb-1">
                        Speaker {msg.original?.speaker} · {langName(msg.original?.language || "")}
                      </p>
                      <p className="text-sm">{msg.original?.text}</p>
                      <div className="mt-2 pt-2 border-t border-white/10">
                        <p className="text-xs text-muted-foreground mb-1">
                          Translation · {langName(msg.translated?.language || "")}
                        </p>
                        <p className="text-sm font-medium">{msg.translated?.text}</p>
                      </div>
                      {msg.confidence && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {(msg.confidence * 100).toFixed(0)}% confidence
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <div className="flex gap-2">
              <Input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message..."
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                aria-label="Message input"
              />
              <Button onClick={handleSend} disabled={!connected || !inputText.trim()} aria-label="Send message">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

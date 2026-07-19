"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { API_BASE_URL } from "@/lib/constants";

interface ConversationMessage {
  type: string;
  original?: { text: string; language: string; speaker: string };
  translated?: { text: string; language: string; speaker: string };
  confidence?: number;
  speaker?: string;
}

export function useConversationWebSocket(roomId: string) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const wsUrl = API_BASE_URL.replace("http", "ws");
    const ws = new WebSocket(`${wsUrl}/ws/conversation/${roomId}`);

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prev) => [...prev, data]);
    };

    wsRef.current = ws;
    return () => ws.close();
  }, [roomId]);

  const sendMessage = useCallback(
    (text: string, sourceLanguage: string, targetLanguage: string, speaker: string) => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            text,
            source_language: sourceLanguage,
            target_language: targetLanguage,
            speaker,
          })
        );
      }
    },
    []
  );

  return { messages, connected, sendMessage };
}

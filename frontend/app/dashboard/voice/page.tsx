"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Loader2, Volume2, Download, Languages } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { VoiceRecorder } from "@/components/translator/voice-recorder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGES } from "@/lib/constants";
import { speechService } from "@/services/speech";
import { translateService } from "@/services/translate";
import { downloadText } from "@/lib/utils";

export default function VoicePage() {
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("es");
  const [transcript, setTranscript] = useState("");
  const [translation, setTranslation] = useState("");

  const speechMutation = useMutation({
    mutationFn: (blob: Blob) => speechService.speechToText(blob, sourceLang),
    onSuccess: async (data) => {
      setTranscript(data.text);
      if (data.text.trim()) {
        const result = await translateService.translate({
          text: data.text,
          source_language: data.language || sourceLang,
          target_language: targetLang,
        });
        setTranslation(result.translated_text);
      }
    },
  });

  const speak = (text: string, lang: string) => {
    if ("speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      speechSynthesis.speak(u);
    }
  };

  return (
    <DashboardShell title="Voice Translation" subtitle="Record, transcribe, and translate speech in real-time">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex flex-wrap gap-4 justify-center">
          <Select value={sourceLang} onValueChange={setSourceLang}>
            <SelectTrigger className="w-48" aria-label="Source language">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((l) => (
                <SelectItem key={l.code} value={l.code}>{l.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={targetLang} onValueChange={setTargetLang}>
            <SelectTrigger className="w-48" aria-label="Target language">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.filter((l) => l.code !== "auto").map((l) => (
                <SelectItem key={l.code} value={l.code}>{l.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-8">
            <VoiceRecorder onRecordingComplete={(blob) => speechMutation.mutate(blob)} />
            {speechMutation.isPending && (
              <div className="flex items-center justify-center gap-2 mt-6 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing speech...
              </div>
            )}
          </CardContent>
        </Card>

        {(transcript || translation) && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Languages className="w-4 h-4" /> Transcription
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{transcript || "—"}</p>
                {transcript && (
                  <Button variant="ghost" size="sm" className="mt-3" onClick={() => speak(transcript, sourceLang)}>
                    <Volume2 className="w-4 h-4" /> Play
                  </Button>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Languages className="w-4 h-4" /> Translation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{translation || "—"}</p>
                {translation && (
                  <div className="flex gap-2 mt-3">
                    <Button variant="ghost" size="sm" onClick={() => speak(translation, targetLang)}>
                      <Volume2 className="w-4 h-4" /> Play
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => downloadText(translation, "voice-translation.txt")}>
                      <Download className="w-4 h-4" /> Download
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </DashboardShell>
  );
}

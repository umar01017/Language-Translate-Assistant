"use client";

import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Upload, Loader2, Download, FileText } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGES } from "@/lib/constants";
import { speechService } from "@/services/speech";
import { downloadText } from "@/lib/utils";

interface SubtitleSegment {
  index: number;
  start_time: number;
  end_time: number;
  text: string;
  translated_text?: string;
}

export default function SubtitlesPage() {
  const [targetLang, setTargetLang] = useState("en");
  const [segments, setSegments] = useState<SubtitleSegment[]>([]);
  const [srtContent, setSrtContent] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const subtitleMutation = useMutation({
    mutationFn: (file: File) => speechService.generateSubtitles(file, targetLang),
    onSuccess: (data) => {
      setSegments(data.segments);
      setSrtContent(data.srt_content || "");
    },
  });

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) subtitleMutation.mutate(file);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <DashboardShell title="AI Subtitle Generator" subtitle="Upload audio or video to generate and translate subtitles">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center gap-4">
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
            <input ref={fileRef} type="file" accept="audio/*,video/*" className="hidden" onChange={handleUpload} aria-label="Upload media file" />
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-white/20 rounded-2xl p-12 text-center hover:border-violet-500/40 hover:bg-white/5 transition-all cursor-pointer"
              aria-label="Upload audio or video file"
            >
              <Upload className="w-10 h-10 mx-auto mb-4 text-muted-foreground" />
              <p className="font-medium">Upload Audio or Video</p>
              <p className="text-sm text-muted-foreground mt-1">MP3, WAV, MP4, WebM supported</p>
            </button>
            {subtitleMutation.isPending && (
              <div className="flex items-center justify-center gap-2 mt-4 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Generating subtitles...
              </div>
            )}
          </CardContent>
        </Card>

        {segments.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="w-5 h-5" /> Generated Subtitles
              </CardTitle>
              {srtContent && (
                <Button size="sm" onClick={() => downloadText(srtContent, "subtitles.srt", "text/srt")}>
                  <Download className="w-4 h-4" /> Export SRT
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
              {segments.map((seg) => (
                <div key={seg.index} className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <p className="text-xs text-muted-foreground mb-2">
                    #{seg.index} · {formatTime(seg.start_time)} → {formatTime(seg.end_time)}
                  </p>
                  <p className="text-sm">{seg.text}</p>
                  {seg.translated_text && (
                    <p className="text-sm text-violet-300 mt-1">{seg.translated_text}</p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}

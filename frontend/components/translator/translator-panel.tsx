"use client";

import { useState, useCallback, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeftRight, Copy, Download, Share2, Star, Undo2, Redo2,
  Sparkles, Volume2, Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGES, TRANSLATION_STYLES } from "@/lib/constants";
import { translateService } from "@/services/translate";
import { copyToClipboard, downloadText } from "@/lib/utils";
import type { TranslateResponse } from "@/types";
import { VoiceRecorder } from "./voice-recorder";
import { speechService } from "@/services/speech";

export function TranslatorPanel() {
  const [sourceText, setSourceText] = useState("");
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("es");
  const [style, setStyle] = useState<string>("");
  const [result, setResult] = useState<TranslateResponse | null>(null);
  const [history, setHistory] = useState<string[]>([""]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const translateMutation = useMutation({
    mutationFn: () =>
      translateService.translate({
        text: sourceText,
        source_language: sourceLang,
        target_language: targetLang,
        style: style || undefined,
      }),
    onSuccess: (data) => setResult(data),
  });

  const speechMutation = useMutation({
    mutationFn: (blob: Blob) => speechService.speechToText(blob, sourceLang),
    onSuccess: (data) => {
      setSourceText(data.text);
      handleTextChange(data.text);
    },
  });

  const handleTextChange = useCallback((text: string) => {
    setSourceText(text);
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(text);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.trim().length > 2) {
      debounceRef.current = setTimeout(() => translateMutation.mutate(), 800);
    }
  }, [history, historyIndex, translateMutation]);

  const swapLanguages = () => {
    if (sourceLang !== "auto") {
      setSourceLang(targetLang);
      setTargetLang(sourceLang);
    }
    if (result) {
      setSourceText(result.translated_text);
      handleTextChange(result.translated_text);
    }
  };

  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setSourceText(history[newIndex]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setSourceText(history[newIndex]);
    }
  };

  const speakText = (text: string, lang: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="space-y-6">
      {/* Language selectors */}
      <div className="flex flex-wrap items-center gap-4">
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

        <Button variant="ghost" size="icon" onClick={swapLanguages} aria-label="Swap languages">
          <ArrowLeftRight className="w-4 h-4" />
        </Button>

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

      {/* Style selector */}
      <div className="flex flex-wrap gap-2">
        {TRANSLATION_STYLES.map((s) => (
          <Button
            key={s.id}
            variant={style === s.id ? "default" : "outline"}
            size="sm"
            onClick={() => setStyle(style === s.id ? "" : s.id)}
          >
            {s.icon} {s.label}
          </Button>
        ))}
      </div>

      {/* Translation panels */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Input</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={undo} aria-label="Undo">
                  <Undo2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={redo} aria-label="Redo">
                  <Redo2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <Textarea
              value={sourceText}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Enter text to translate..."
              className="min-h-[200px] text-base"
              aria-label="Source text"
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{sourceText.length} / 10,000</span>
              <VoiceRecorder onRecordingComplete={(blob) => speechMutation.mutate(blob)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Output</span>
              <div className="flex gap-1">
                {result && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard(result.translated_text)}
                      aria-label="Copy translation"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => downloadText(result.translated_text, "translation.txt")}
                      aria-label="Download translation"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => speakText(result.translated_text, targetLang)}
                      aria-label="Play translation"
                    >
                      <Volume2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Share">
                      <Share2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Add to favorites">
                      <Star className="w-4 h-4" />
                    </Button>
                  </>
                )}
              </div>
            </div>
            <div className="min-h-[200px] text-base leading-relaxed">
              {translateMutation.isPending ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Translating...
                </div>
              ) : result ? (
                result.translated_text
              ) : (
                <span className="text-muted-foreground">Translation will appear here...</span>
              )}
            </div>
            {result && (
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>Confidence: {(result.confidence * 100).toFixed(0)}%</span>
                {result.tone && <span>Tone: {result.tone}</span>}
                {result.sentiment && <span>Sentiment: {result.sentiment}</span>}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-violet-400" />
                  <h3 className="font-semibold">AI Insights</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-6 text-sm">
                  {result.explanation && (
                    <div>
                      <h4 className="font-medium mb-1 text-violet-300">Explanation</h4>
                      <p className="text-muted-foreground">{result.explanation}</p>
                    </div>
                  )}
                  {result.alternatives.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-1 text-violet-300">Alternatives</h4>
                      <ul className="list-disc list-inside text-muted-foreground">
                        {result.alternatives.map((alt, i) => <li key={i}>{alt}</li>)}
                      </ul>
                    </div>
                  )}
                  {result.grammar_suggestions.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-1 text-violet-300">Grammar Suggestions</h4>
                      <ul className="list-disc list-inside text-muted-foreground">
                        {result.grammar_suggestions.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  )}
                  {result.example_sentences.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-1 text-violet-300">Examples</h4>
                      <ul className="list-disc list-inside text-muted-foreground">
                        {result.example_sentences.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  )}
                  {result.synonyms.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-1 text-violet-300">Synonyms</h4>
                      <p className="text-muted-foreground">{result.synonyms.join(", ")}</p>
                    </div>
                  )}
                  {result.pronunciation && (
                    <div>
                      <h4 className="font-medium mb-1 text-violet-300">Pronunciation</h4>
                      <p className="text-muted-foreground">{result.pronunciation}</p>
                    </div>
                  )}
                  {result.difficulty_level && (
                    <div>
                      <h4 className="font-medium mb-1 text-violet-300">Difficulty</h4>
                      <p className="text-muted-foreground">{result.difficulty_level}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={() => translateMutation.mutate()}
        disabled={!sourceText.trim() || translateMutation.isPending}
        className="w-full"
        size="lg"
      >
        {translateMutation.isPending ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Translating...</>
        ) : (
          <><Sparkles className="w-4 h-4" /> Translate</>
        )}
      </Button>
    </div>
  );
}

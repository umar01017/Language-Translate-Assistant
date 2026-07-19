"use client";

import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Upload, Loader2, Download, ImageIcon, FileText } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGES } from "@/lib/constants";
import { speechService } from "@/services/speech";
import { downloadText } from "@/lib/utils";

export default function OCRPage() {
  const [targetLang, setTargetLang] = useState("en");
  const [ocrResult, setOcrResult] = useState<{ extracted_text: string; translated_text?: string; confidence: number } | null>(null);
  const [pdfResult, setPdfResult] = useState<{ original_pages: number; translated_text: string } | null>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);

  const ocrMutation = useMutation({
    mutationFn: (file: File) => speechService.ocrTranslate(file, targetLang),
    onSuccess: (data) => setOcrResult(data),
  });

  const pdfMutation = useMutation({
    mutationFn: (file: File) => speechService.translatePdf(file, targetLang),
    onSuccess: (data) => setPdfResult(data),
  });

  return (
    <DashboardShell title="AI OCR & PDF Translator" subtitle="Extract text from images and translate PDF documents">
      <div className="max-w-4xl mx-auto space-y-6">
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

        <Tabs defaultValue="ocr">
          <TabsList>
            <TabsTrigger value="ocr"><ImageIcon className="w-4 h-4 mr-1" /> OCR</TabsTrigger>
            <TabsTrigger value="pdf"><FileText className="w-4 h-4 mr-1" /> PDF</TabsTrigger>
          </TabsList>

          <TabsContent value="ocr" className="space-y-4">
            <Card>
              <CardContent className="p-8">
                <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) ocrMutation.mutate(file);
                }} />
                <button
                  onClick={() => imageRef.current?.click()}
                  className="w-full border-2 border-dashed border-white/20 rounded-2xl p-12 text-center hover:border-violet-500/40 hover:bg-white/5 transition-all cursor-pointer"
                >
                  <ImageIcon className="w-10 h-10 mx-auto mb-4 text-muted-foreground" />
                  <p className="font-medium">Upload Image</p>
                  <p className="text-sm text-muted-foreground mt-1">PNG, JPG, WebP supported</p>
                </button>
                {ocrMutation.isPending && (
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <Loader2 className="w-4 h-4 animate-spin" /> Extracting text...
                  </div>
                )}
              </CardContent>
            </Card>

            {ocrResult && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Extracted & Translated Text</CardTitle>
                  <Button size="sm" onClick={() => downloadText(ocrResult.translated_text || ocrResult.extracted_text, "ocr-translation.txt")}>
                    <Download className="w-4 h-4" /> Download
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Original ({(ocrResult.confidence * 100).toFixed(0)}% confidence)</p>
                    <p className="text-sm">{ocrResult.extracted_text}</p>
                  </div>
                  {ocrResult.translated_text && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Translation</p>
                      <p className="text-sm text-violet-300">{ocrResult.translated_text}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="pdf" className="space-y-4">
            <Card>
              <CardContent className="p-8">
                <input ref={pdfRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) pdfMutation.mutate(file);
                }} />
                <button
                  onClick={() => pdfRef.current?.click()}
                  className="w-full border-2 border-dashed border-white/20 rounded-2xl p-12 text-center hover:border-violet-500/40 hover:bg-white/5 transition-all cursor-pointer"
                >
                  <Upload className="w-10 h-10 mx-auto mb-4 text-muted-foreground" />
                  <p className="font-medium">Upload PDF</p>
                  <p className="text-sm text-muted-foreground mt-1">PDF documents up to 50MB</p>
                </button>
                {pdfMutation.isPending && (
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <Loader2 className="w-4 h-4 animate-spin" /> Translating PDF...
                  </div>
                )}
              </CardContent>
            </Card>

            {pdfResult && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Translated PDF ({pdfResult.original_pages} pages)</CardTitle>
                  <Button size="sm" onClick={() => downloadText(pdfResult.translated_text, "translated-document.txt")}>
                    <Download className="w-4 h-4" /> Download
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="max-h-[400px] overflow-y-auto text-sm whitespace-pre-wrap leading-relaxed">
                    {pdfResult.translated_text}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardShell>
  );
}

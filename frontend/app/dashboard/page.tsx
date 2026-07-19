"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Languages, Mic, History, TrendingUp, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardNavbar } from "@/components/dashboard/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { analyticsService } from "@/services/analytics";
import { historyService } from "@/services/history";
import { settingsService } from "@/services/settings";
import { formatDate, truncate } from "@/lib/utils";
import { LANGUAGES } from "@/lib/constants";

export default function DashboardPage() {
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["analytics"],
    queryFn: () => analyticsService.getAnalytics(),
  });

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ["history", { limit: 5 }],
    queryFn: () => historyService.getHistory({ limit: 5 }),
  });

  const { data: favorites } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => settingsService.getFavorites(),
  });

  const langName = (code: string) => LANGUAGES.find((l) => l.code === code)?.name || code;

  const stats = [
    { label: "Total Translations", value: analytics?.total_translations ?? 0, icon: Languages, color: "from-violet-600 to-indigo-600" },
    { label: "Words Translated", value: analytics?.total_word_count ?? 0, icon: TrendingUp, color: "from-blue-600 to-cyan-600" },
    { label: "Speech Sessions", value: analytics?.speech_usage_count ?? 0, icon: Mic, color: "from-emerald-600 to-teal-600" },
    { label: "Avg Confidence", value: `${((analytics?.average_confidence ?? 0) * 100).toFixed(0)}%`, icon: Sparkles, color: "from-amber-600 to-orange-600" },
  ];

  return (
    <div className="flex min-h-screen">
      <DashboardSidebar />
      <main className="flex-1 ml-[260px]">
        <DashboardNavbar title="Dashboard" subtitle="Welcome back to PolyVoice AI" />

        <div className="p-6 space-y-8">
          {/* Stats */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">{stat.label}</p>
                          {analyticsLoading ? (
                            <Skeleton className="h-8 w-20 mt-1" />
                          ) : (
                            <p className="text-2xl font-bold mt-1">{stat.value}</p>
                          )}
                        </div>
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Quick Translate */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Quick Translate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">Jump into the translator for instant AI-powered translations.</p>
                <Link href="/dashboard/translator">
                  <Button>
                    Open Translator <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Favorite Languages */}
            <Card>
              <CardHeader>
                <CardTitle>Favorite Languages</CardTitle>
              </CardHeader>
              <CardContent>
                {favorites && favorites.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {favorites.map((f) => (
                      <span key={f.language} className="px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-sm">
                        {f.language_name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No favorites yet. Add languages from the translator.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" /> Recent Activity
              </CardTitle>
              <Link href="/dashboard/history">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {historyLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : history?.items.length ? (
                <div className="space-y-3">
                  {history.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{truncate(item.source_text, 60)}</p>
                        <p className="text-xs text-muted-foreground truncate">{truncate(item.translated_text, 60)}</p>
                      </div>
                      <div className="text-right ml-4 shrink-0">
                        <p className="text-xs text-muted-foreground">
                          {langName(item.source_language)} → {langName(item.target_language)}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatDate(item.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No translations yet. Start translating!</p>
              )}
            </CardContent>
          </Card>

          {/* AI Suggestions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-violet-400" /> AI Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { title: "Try Voice Mode", desc: "Record speech for instant transcription and translation", href: "/dashboard/voice" },
                  { title: "Conversation Mode", desc: "Enable real-time bilingual conversations", href: "/dashboard/conversation" },
                  { title: "Upload Subtitles", desc: "Generate and translate subtitles from audio/video", href: "/dashboard/subtitles" },
                ].map((s) => (
                  <Link key={s.title} href={s.href}>
                    <div className="p-4 rounded-xl border border-white/10 hover:border-violet-500/30 hover:bg-white/5 transition-all cursor-pointer">
                      <h4 className="font-medium text-sm mb-1">{s.title}</h4>
                      <p className="text-xs text-muted-foreground">{s.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

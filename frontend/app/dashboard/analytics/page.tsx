"use client";

import { useQuery } from "@tanstack/react-query";
import { Languages, Mic, TrendingUp, BarChart3 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts";
import { analyticsService } from "@/services/analytics";
import { LANGUAGES } from "@/lib/constants";

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["analytics"],
    queryFn: () => analyticsService.getAnalytics(),
  });

  const langName = (code: string) => LANGUAGES.find((l) => l.code === code)?.name || code;

  const stats = [
    { label: "Total Translations", value: data?.total_translations ?? 0, icon: BarChart3 },
    { label: "Words Translated", value: data?.total_word_count ?? 0, icon: TrendingUp },
    { label: "Speech Sessions", value: data?.speech_usage_count ?? 0, icon: Mic },
    { label: "Avg Confidence", value: `${((data?.average_confidence ?? 0) * 100).toFixed(0)}%`, icon: Languages },
  ];

  return (
    <DashboardShell title="Analytics" subtitle="Track your translation usage and patterns">
      <div className="space-y-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      {isLoading ? (
                        <Skeleton className="h-8 w-16 mt-1" />
                      ) : (
                        <p className="text-2xl font-bold mt-1">{stat.value}</p>
                      )}
                    </div>
                    <Icon className="w-8 h-8 text-violet-400 opacity-60" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {!isLoading && data && (
          <>
            <Card>
              <CardContent className="p-5">
                <p className="text-sm text-muted-foreground">Most Translated Language</p>
                <p className="text-xl font-bold mt-1">{langName(data.most_translated_language)}</p>
              </CardContent>
            </Card>
            <AnalyticsCharts data={data} />
          </>
        )}

        {isLoading && (
          <div className="grid lg:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full rounded-2xl" />
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

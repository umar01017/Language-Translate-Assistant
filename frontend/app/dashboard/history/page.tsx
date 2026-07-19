"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Star, Trash2, Download, Filter } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { historyService } from "@/services/history";
import { formatDate, truncate, downloadText } from "@/lib/utils";
import { LANGUAGES } from "@/lib/constants";

export default function HistoryPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [favoriteOnly, setFavoriteOnly] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["history", { query, sortBy, favoriteOnly, page }],
    queryFn: () => historyService.getHistory({
      query: query || undefined,
      sort_by: sortBy,
      favorite: favoriteOnly,
      page,
      limit: 15,
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => historyService.deleteHistory(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["history"] }),
  });

  const favoriteMutation = useMutation({
    mutationFn: (id: string) => historyService.toggleFavorite(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["history"] }),
  });

  const handleExport = async () => {
    const csv = await historyService.exportCsv();
    downloadText(csv, "translation_history.csv", "text/csv");
  };

  const langName = (code: string) => LANGUAGES.find((l) => l.code === code)?.name || code;

  return (
    <DashboardShell title="Translation History" subtitle="Search, filter, and manage your translations">
      <div className="space-y-6">
        <div className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search translations..."
              className="pl-9"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              aria-label="Search history"
            />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40" aria-label="Sort by">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="created_at">Date</SelectItem>
              <SelectItem value="confidence">Confidence</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant={favoriteOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setFavoriteOnly(favoriteOnly ? undefined : true)}
          >
            <Filter className="w-4 h-4" /> Favorites
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : data?.items.length ? (
          <>
            <div className="space-y-3">
              {data.items.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{truncate(item.source_text, 120)}</p>
                        <p className="text-sm text-violet-300 mt-1">{truncate(item.translated_text, 120)}</p>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                          <span>{langName(item.source_language)} → {langName(item.target_language)}</span>
                          <span>{(item.confidence * 100).toFixed(0)}% confidence</span>
                          {item.tone && <span>Tone: {item.tone}</span>}
                          <span>{formatDate(item.created_at)}</span>
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => favoriteMutation.mutate(item.id)}
                          aria-label={item.favorite ? "Remove from favorites" : "Add to favorites"}
                        >
                          <Star className={`w-4 h-4 ${item.favorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(item.id)}
                          aria-label="Delete translation"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {data.pages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                <span className="text-sm text-muted-foreground">Page {page} of {data.pages}</span>
                <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            )}
          </>
        ) : (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              No translations found. Start translating to build your history.
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}

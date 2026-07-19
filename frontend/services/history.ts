import { api } from "@/lib/api-client";
import type { HistoryItem, HistoryListResponse } from "@/types";

export const historyService = {
  async getHistory(params: {
    query?: string;
    source_language?: string;
    target_language?: string;
    favorite?: boolean;
    sort_by?: string;
    sort_order?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<HistoryListResponse> {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.set(key, String(value));
      }
    });
    const query = searchParams.toString();
    return api.get<HistoryListResponse>(`/api/history${query ? `?${query}` : ""}`);
  },

  async deleteHistory(id: string) {
    return api.delete(`/api/history/${id}`);
  },

  async toggleFavorite(id: string): Promise<HistoryItem> {
    return api.put<HistoryItem>(`/api/history/${id}/favorite`);
  },

  async exportCsv(): Promise<string> {
    return api.get<string>("/api/history/export/csv");
  },
};

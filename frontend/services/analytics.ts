import { api } from "@/lib/api-client";
import type { AnalyticsData } from "@/types";

export const analyticsService = {
  async getAnalytics(): Promise<AnalyticsData> {
    return api.get<AnalyticsData>("/api/analytics");
  },
};

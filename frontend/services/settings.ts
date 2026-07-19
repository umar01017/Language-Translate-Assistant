import { api } from "@/lib/api-client";
import type { UserSettings } from "@/types";

export const settingsService = {
  async getSettings(): Promise<UserSettings> {
    return api.get<UserSettings>("/api/settings");
  },

  async updateSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    return api.put<UserSettings>("/api/settings", settings);
  },

  async getFavorites() {
    return api.get<{ language: string; language_name: string }[]>("/api/settings/favorites");
  },

  async addFavorite(language: string, languageName: string) {
    return api.post("/api/settings/favorites", { language, language_name: languageName });
  },

  async removeFavorite(language: string) {
    return api.delete(`/api/settings/favorites/${language}`);
  },
};

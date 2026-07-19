"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { Loader2, Save, User, Lock, Bell, Globe, Mic } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { settingsService } from "@/services/settings";
import { authService } from "@/services/auth";
import { LANGUAGES } from "@/lib/constants";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { setTheme } = useTheme();
  const user = authService.getStoredUser();

  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileEmail, setProfileEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [profileMsg, setProfileMsg] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");

  const { data: settings, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: () => settingsService.getSettings(),
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (updates: Record<string, unknown>) => settingsService.updateSettings(updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });

  const handleThemeChange = (theme: string) => {
    setTheme(theme);
    updateSettingsMutation.mutate({ theme });
  };

  const handleProfileSave = async () => {
    try {
      await authService.updateProfile({ name: profileName, email: profileEmail });
      setProfileMsg("Profile updated successfully");
    } catch (e) {
      setProfileMsg(e instanceof Error ? e.message : "Update failed");
    }
  };

  const handlePasswordSave = async () => {
    try {
      await authService.updatePassword(currentPassword, newPassword);
      setPasswordMsg("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
    } catch (e) {
      setPasswordMsg(e instanceof Error ? e.message : "Update failed");
    }
  };

  if (isLoading) {
    return (
      <DashboardShell title="Settings">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Settings" subtitle="Manage your account and preferences">
      <Tabs defaultValue="general" className="max-w-3xl">
        <TabsList>
          <TabsTrigger value="general"><Globe className="w-4 h-4 mr-1" /> General</TabsTrigger>
          <TabsTrigger value="profile"><User className="w-4 h-4 mr-1" /> Profile</TabsTrigger>
          <TabsTrigger value="security"><Lock className="w-4 h-4 mr-1" /> Security</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Appearance</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Theme</Label>
                <Select value={settings?.theme || "system"} onValueChange={handleThemeChange}>
                  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Bell className="w-4 h-4" /> Notifications</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Label htmlFor="notifications">Enable notifications</Label>
                <Switch
                  id="notifications"
                  checked={settings?.notifications ?? true}
                  onCheckedChange={(v) => updateSettingsMutation.mutate({ notifications: v })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="w-4 h-4" /> Languages</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Default Source</Label>
                <Select
                  value={settings?.default_source_language || "auto"}
                  onValueChange={(v) => updateSettingsMutation.mutate({ default_source_language: v })}
                >
                  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((l) => <SelectItem key={l.code} value={l.code}>{l.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <Label>Default Target</Label>
                <Select
                  value={settings?.default_target_language || "en"}
                  onValueChange={(v) => updateSettingsMutation.mutate({ default_target_language: v })}
                >
                  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.filter((l) => l.code !== "auto").map((l) => (
                      <SelectItem key={l.code} value={l.code}>{l.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-detect">Auto-detect language</Label>
                <Switch
                  id="auto-detect"
                  checked={settings?.auto_detect ?? true}
                  onCheckedChange={(v) => updateSettingsMutation.mutate({ auto_detect: v })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Mic className="w-4 h-4" /> Voice</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="voice">Enable voice features</Label>
                <Switch
                  id="voice"
                  checked={settings?.voice_enabled ?? true}
                  onCheckedChange={(v) => updateSettingsMutation.mutate({ voice_enabled: v })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="save-history">Save translation history</Label>
                <Switch
                  id="save-history"
                  checked={settings?.save_history ?? true}
                  onCheckedChange={(v) => updateSettingsMutation.mutate({ save_history: v })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile" className="space-y-6 mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Profile Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={profileName} onChange={(e) => setProfileName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} />
              </div>
              {profileMsg && <p className="text-sm text-muted-foreground">{profileMsg}</p>}
              <Button onClick={handleProfileSave}>
                <Save className="w-4 h-4" /> Save Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Change Password</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input id="current-password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input id="new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              {passwordMsg && <p className="text-sm text-muted-foreground">{passwordMsg}</p>}
              <Button onClick={handlePasswordSave}>
                <Lock className="w-4 h-4" /> Update Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardShell>
  );
}

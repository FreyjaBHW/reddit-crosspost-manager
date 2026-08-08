export type SettingsTheme = "dark" | "light" | "system";

export interface SettingsNotifications {
  enabled: boolean;
  onComplete: boolean;
  onError: boolean;
  onPause?: boolean;
}

export interface Settings {
  id: string;
  defaultMinDelay: number;
  defaultMaxDelay: number;
  defaultRandomizeDelay: boolean;
  theme: SettingsTheme;
  language: string;
  timezone: string;
  notifications: SettingsNotifications;
  updatedAt: string;
}

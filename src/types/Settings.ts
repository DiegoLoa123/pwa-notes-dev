export interface Settings {
  id: "app-settings"; // clave única
  theme: "light" | "dark" | "system";
  fontSize: number; // px
  customColors: {
    primary?: string;
    accent?: string;
  };
  lockEnabled: boolean;
  pinHash?: string; // SHA-256
  lastBackup?: number;
}
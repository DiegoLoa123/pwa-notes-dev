// src/services/settingsService.ts
import { initDB } from "../db/indexedDbClient";
import type { Settings } from "../types";

const SETTINGS_ID = "app-settings";

const DEFAULT_SETTINGS: Settings = {
  id: SETTINGS_ID,
  theme: "system",
  fontSize: 16,
  customColors: {},
  lockEnabled: false,
};

export const settingsService = {
  async get(): Promise<Settings> {
    const db = await initDB();
    const existing = await db.get("settings", SETTINGS_ID);
    if (existing) return existing;

    // si no hay nada, devolvemos defaults y persistimos
    await db.put("settings", DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  },

  async save(settings: Settings): Promise<void> {
    const db = await initDB();
    await db.put("settings", settings);
  },

  async update(partial: Partial<Omit<Settings, "id">>): Promise<Settings> {
    const current = await this.get();
    const updated: Settings = {
      ...current,
      ...partial,
      id: SETTINGS_ID, // asegurar que no se rompa la clave
    };

    await this.save(updated);
    return updated;
  },

  // Atajo para guardar cambios de tema
  async setTheme(theme: Settings["theme"]): Promise<Settings> {
    return this.update({ theme });
  },

  // Atajo para fuente
  async setFontSize(size: number): Promise<Settings> {
    return this.update({ fontSize: size });
  },

  // Activar/desactivar bloqueo general de la app
  async setLockEnabled(enabled: boolean): Promise<Settings> {
    return this.update({ lockEnabled: enabled });
  },

  // Guardar hash del PIN (ya hasheado en otra capa)
  async setPinHash(pinHash?: string): Promise<Settings> {
    return this.update({ pinHash, lockEnabled: !!pinHash });
  },

  async setLastBackup(timestamp: number): Promise<Settings> {
    return this.update({ lastBackup: timestamp });
  },
};

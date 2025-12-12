import { create } from "zustand";
import { persist } from "zustand/middleware";

type FontSize = "sm" | "md" | "lg";

interface SettingsState {
  darkMode: boolean;
  fontSize: FontSize;
  primaryColor: string;

  toggleDarkMode: () => void;
  setFontSize: (s: FontSize) => void;
  setPrimaryColor: (c: string) => void;

  applyTheme: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set,get) => ({
      // valores por defecto
      darkMode: true,
      fontSize: "md",
      primaryColor: "#4F46E5",

      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      setFontSize: (s) => set({ fontSize: s }),
      setPrimaryColor: (c) => set({ primaryColor: c }),
      applyTheme: () => {
        const { darkMode } = get();
        const body = document.getElementsByTagName("body")[0];
        body.style.color = darkMode ? "white" : "black";
      },
    }),
    { name: "settings-store" }
  )
);

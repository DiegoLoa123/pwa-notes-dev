// RootLayout.tsx
import { Outlet } from "react-router-dom";
import { useSettingsStore } from "../store/useSettingsStore";
import { useEffect } from "react";

export default function RootLayout() {
  const { darkMode, applyTheme } = useSettingsStore();

  useEffect(() => {
    applyTheme();
  }, [darkMode]);

  return (
    <div className="app-root">
      <Outlet />
    </div>
  );
}
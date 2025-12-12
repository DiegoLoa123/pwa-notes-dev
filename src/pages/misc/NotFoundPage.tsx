// NotFoundPage.tsx
import { useNavigate } from "react-router-dom";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useBreakpoint } from "../../hooks/useBreakpoint";

/**
 * Props para NotFoundPage.
 * - si pasas `darkMode`, `toggleDarkMode` o `xs` el componente usará esos valores;
 *   si no, caerá en los hooks/store del app (consistencia con tu MainLayout).
 */
export interface NotFoundPageProps {
  darkMode?: boolean;
  toggleDarkMode?: () => void;
  xs?: boolean;
  /** Mensaje opcional a mostrar */
  message?: string;
  /** Callback opcional para "ir al inicio" (si no se pasa, usa useNavigate()) */
  onGoHome?: () => void;
}

export default function NotFoundPage(props: NotFoundPageProps) {
  const {
    darkMode: propDarkMode,
    toggleDarkMode: propToggle,
    xs: propXs,
    message = "Página no encontrada",
    onGoHome,
  } = props;

  // fallback a store/hooks del app (igual que en MainLayout)
  const { darkMode: storeDarkMode, toggleDarkMode: storeToggle } = useSettingsStore();
  const { xs: bpXs } = useBreakpoint();

  const darkMode = propDarkMode ?? storeDarkMode;
  const toggleDarkMode = propToggle ?? storeToggle;
  const xs = propXs ?? bpXs;

  const navigate = useNavigate();
  const handleGoHome = () => {
    if (onGoHome) return onGoHome();
    navigate("/", { replace: true });
  };

  return (
    <section
      className={`min-h-screen flex flex-col items-center justify-center p-6 transition
        ${
          darkMode
            ? "bg-linear-to-br from-black via-emerald-950 to-green-950 text-gray-100"
            : "bg-linear-to-t from-sky-200 to-white text-gray-900"
        }`}
    >
      <div className="max-w-2xl w-full text-center px-4">
        {/* Icon */}
        <div
          className={`mx-auto mb-4 inline-flex items-center justify-center rounded-full p-4
            ${darkMode ? "bg-slate-800" : "bg-amber-200"}`}
          aria-hidden
        >
          {/* SVG grande centrado */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="54"
            height="54"
            viewBox="0 0 24 24"
            fill="none"
            stroke={darkMode ? "currentColor" : "#111827"}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="inline-block"
          >
            <path d="M10 3H5a2 2 0 0 0-2 2v5" />
            <path d="M14 21h5a2 2 0 0 0 2-2v-5" />
            <path d="M21 3l-9 9" />
            <path d="M3 21l9-9" />
          </svg>
        </div>

        <h1 className="text-2xl sm:text-3xl font-semibold mb-2">
          {message}
        </h1>

        <p className="mb-6 text-sm sm:text-base opacity-80">
          Lo sentimos - no pudimos encontrar la página que buscabas.
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={handleGoHome}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md font-medium
              focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
              ${darkMode
                ? "bg-amber-400 text-gray-900 focus-visible:ring-amber-500 focus-visible:ring-offset-slate-900"
                : "bg-green-700 text-white focus-visible:ring-green-700 focus-visible:ring-offset-white"
              } transition`}
            aria-label="Ir al inicio"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="inline-block"
            >
              <path d="M3 11l9-7 9 7" />
              <path d="M9 22V12h6v10" />
            </svg>
            <span>Ir al inicio</span>
          </button>

          <button
            onClick={toggleDarkMode}
            className={`p-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
              ${darkMode ? "bg-gray-700 hover:bg-gray-600 focus-visible:ring-gray-600 focus-visible:ring-offset-slate-900" : "bg-green-600 hover:bg-green-500 focus-visible:ring-green-600 focus-visible:ring-offset-white"}
              transition`}
            aria-label="Cambiar tema"
            title="Cambiar tema"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>

        {/* Extra: mensaje compacto en vistas xs */}
        {xs && (
          <p className="mt-4 text-xs opacity-60">
            Si crees que esto es un error, vuelve al inicio o revisa la URL.
          </p>
        )}
      </div>
    </section>
  );
}

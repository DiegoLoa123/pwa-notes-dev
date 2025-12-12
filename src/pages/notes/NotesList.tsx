import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useNotesStore } from "../../store/useNotesStore";
import { formatTimeAgo } from "../../utils/timeType";

// Paleta de fondos para las tarjetas (como tus "álbumes")
const bgColors = {
  green: "bg-linear-to-br from-green-900 to-green-950",
  blue: "bg-linear-to-br from-blue-900 to-blue-950",
  purple: "bg-linear-to-br from-purple-900 to-purple-950",
  red: "bg-linear-to-br from-red-900 to-red-950",
};

type BgColorKey = keyof typeof bgColors;
const bgKeys = Object.keys(bgColors) as BgColorKey[];

// Iconos y colores de acento para ir variando entre notas
const icons = ["💡", "📚", "📝", "⭐", "📌", "🎧", "🔖", "📓"];
const accentColors = ["#22c55e", "#0ea5e9", "#a855f7", "#f97316", "#facc15", "#ec4899", "#6366f1", "#14b8a6"];

function getExcerpt(text: string, max = 80): string {
  if (!text) return "Sin contenido";
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max) + "…";
}

export default function NotesList() {
  const { darkMode } = useSettingsStore();
  const navigate = useNavigate();
  const { notes, isLoading, error, loadNotes } = useNotesStore();

  useEffect(() => {
    loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <div className="py-6 text-center text-sm opacity-80">
        Cargando notas...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6 text-center text-sm text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2 sm:gap-6">
      {/* Notas reales */}
      {notes.map((note, ix) => {
        const bgKey = bgKeys[ix % bgKeys.length];
        const accent = accentColors[ix % accentColors.length];
        const icon = icons[ix % icons.length];

        const title = note.title?.trim() || "Nota sin título";
        const description = getExcerpt(note.content || "");
        const badgeText =
          note.tags && note.tags.length > 0
            ? `${note.tags.length} tag${note.tags.length > 1 ? "s" : ""}`
            : "0 tag";
        const timeAgo = formatTimeAgo(note.updatedAt);

        return (
          <Link
            key={ix}
            to={`${note.id}`} 
            onClick={() => navigate(`/app/notes/${note.id}`)}
            className={`
              rounded-xl cursor-pointer border-2 transition-all
              ${darkMode ? `${bgColors[bgKey]}} border-transparent` : `bg-white/40 border-green-700`}
              outline-none hover:border-yellow-500 focus:border-yellow-500 hover:-translate-y-0.5
            `}
          >
            <div className={`flex justify-between rounded-t-lg items-center p-1 pl-4 ${darkMode ? 'bg-transparent' : bgColors[bgKey]}`}>
              {/* Accent bar */}
              <div
                className="w-16 p-1.5 rounded"
                style={{ backgroundColor: accent }}
              ></div>
              {/* Icon corner */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-bold"
                style={{ backgroundColor: accent }}
              >
                {icon}
              </div>
            </div>

            {/* Title */}
            <h3 className="text-lg mx-3 mb-2 whitespace-nowrap overflow-hidden text-ellipsis">{title}</h3>

            {/* Description */}
            <p className="text-sm mx-6 mb-4 whitespace-nowrap overflow-hidden text-ellipsis">{description}</p>

            {/* Footer: tags + time */}
            <div className="flex justify-between items-center m-1 text-xs">
              <span
                className="px-2 py-1 rounded-full"
                style={{
                  backgroundColor: `${accent}20`,
                  color: accent,
                  border: `1px solid ${accent}`,
                }}
              >
                {badgeText}
              </span>

              <span className="bg-slate-200/30 ring ring-slate-500 px-2 py-1 rounded-full">
                {timeAgo}
              </span>
            </div>
          </Link>
        );
      })}

      {/* Tarjeta para crear nueva nota */}
      <div
        onClick={() => navigate("/app/notes/new")}
        className={`
          ${
            darkMode
              ? "bg-black/20 border-yellow-500 hover:bg-black/40"
              : "bg-emerald-100/20 border-green-700 hover:bg-green-400/20"
          }
          border-2 border-dashed rounded-xl p-5 cursor-pointer
          flex flex-col items-center justify-center gap-2 transition
        `}
      >
        <span
          className={`
            ${
              darkMode
                ? "border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black"
                : "border-green-700 text-green-700 hover:bg-green-700 hover:text-emerald-100"
            }
            w-14 h-14 pb-2.5 text-5xl flex items-center justify-center rounded-full border-2
          `}
        >
          +
        </span>
        <h3 className={darkMode ? "text-yellow-500" : "text-green-800"}>
          Nueva nota
        </h3>
        <p
          className={`${
            darkMode ? "text-lime-500 " : "text-green-800"
          } text-sm text-center max-sm:hidden`}
        >
          Crea una nueva colección de ideas
        </p>
      </div>
    </div>
  );
}

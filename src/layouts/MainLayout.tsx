import { useEffect, useState } from "react";
import { Outlet, Link } from "react-router-dom";

import { useSettingsStore } from "../store/useSettingsStore";
import { useNotesStore } from "../store/useNotesStore";

import { useBreakpoint } from "../hooks/useBreakpoint";
import { noteService } from "../services/noteService";

export default function MainLayout() {
  const { darkMode, toggleDarkMode } = useSettingsStore();
  const { xs } = useBreakpoint();

  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const { notes, error, loadNotes } = useNotesStore();

  useEffect(() => {
    !isDeleting && loadNotes();
  }, [isDeleting]);

  // 🗑 Eliminar nota
  async function handleDelete() {
    if (!notes.length) return;
    const ok = confirm("¿Eliminar todas las nota? Esta acción no se puede deshacer.");
    if (!ok) return;

    try {
      setIsDeleting(true);
      await noteService.clearAll;
    } catch (err) {
      console.error(err);
      alert("Ocurrió un error al eliminar la nota.");
    } finally {
      setIsDeleting(false);
    }
  }
  

  if (error) {
    return (
      <div className="py-6 text-center text-sm text-red-400">
        {error}
      </div>
    );
  }

  return (
    <section
      className={`min-h-screen flex flex-col ${
        darkMode
          ? "bg-linear-to-br from-black via-emerald-950 to-green-950"
          : "bg-linear-to-t from-sky-200 to-white"
      } transition`}
    >
      {/* Header */}
      <header
        className={`${
          darkMode ? "bg-slate-900 border-amber-300" : "bg-green-900 border-lime-400"
        } max-sm:p-2 sm:px-8 sm:py-5 border-b-2`}
      >
        <div className="flex max-sm:flex-col sm:justify-between items-center">
          <div>
            <h1 className="max-sm:text-center text-amber-300 text-2xl font-semibold">
              📚 Note Pro Dev
            </h1>
            <p className="max-sm:hidden text-lime-500 mt-1">
              Colecciona tus ideas y registralas
            </p>
          </div>

          <div className="max-sm:w-full flex items-center max-sm:justify-between gap-2 sm:gap-3">
            {/* ejemplo de toggle de tema pequeño */}
            <button
              onClick={toggleDarkMode}
              aria-label="Cambiar tema"
              className={`p-1 rounded-md ${
                darkMode ? 
                  "bg-gray-700 hover:bg-gray-600 focus-visible:ring-gray-700 focus-visible:ring-offset-slate-900" : 
                  "bg-green-700 hover:bg-green-600 focus-visible:ring-green-700 focus-visible:ring-offset-green-900"
              } cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2`}
            >
              {darkMode ? "☀️":"🌙"}
            </button>
            <input
              type="text"
              placeholder="🔍 Buscar álbumes..."
              className={`${
                darkMode ? 
                  "bg-gray-700 hover:bg-gray-600 focus-visible:ring-gray-700 focus-visible:ring-offset-slate-900" : 
                  "bg-green-700 hover:bg-green-600 focus-visible:ring-green-700 focus-visible:ring-offset-green-900"
              } max-sm:w-full py-1 px-2 rounded-md text-sm placeholder-white/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2`}
            />

            <button
              onClick={handleDelete}
              disabled={isDeleting}
              aria-label="Cambiar tema"
              className={`p-1 rounded-md bg-red-500 text-white hover:bg-red-600 focus-visible:ring-red-500 focus-visible:ring-offset-red-900 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="w-5 h-5">
                <path d="M3 6h18" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /> 
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /> 
                <line x1="9" y1="11" x2="9" y2="17" /> <line x1="12" y1="11" x2="12" y2="17" /> <line x1="15" y1="11" x2="15" y2="17" />
              </svg>
            </button>

            <Link 
              to={'new'}
              className="inline-flex items-center gap-1 p-1 rounded-md bg-amber-400 text-black hover:bg-amber-300 focus-visible:ring-amber-500 focus-visible:ring-offset-amber-900 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke="#000" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                <path d="M12 5v14 M5 12h14" />
              </svg> {xs && 'Nuevo Álbum'}
            </Link>
          </div>
        </div>
      </header>

      {/* Main scrollable area */}
      <main className="flex-1 overflow-y-auto max-sm:px-1 max-sm:py-3 sm:p-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer
        className={`${
          darkMode ? "bg-slate-900 border-amber-300" : "bg-green-900 border-lime-400"
        } px-8 py-4 border-t flex justify-between items-center`}
      >
        <div className="flex gap-6 text-sm text-lime-500">
          {notes.length} notas
        </div>
        <i className="opacity-40">EPC.io</i>
      </footer>
    </section>
  );
}
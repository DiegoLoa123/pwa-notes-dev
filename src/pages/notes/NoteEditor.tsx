
// src/pages/NoteEditor.tsx
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

import { useBreakpoint } from "../../hooks/useBreakpoint";
import { useSettingsStore } from "../../store/useSettingsStore";
import { markdownComponents } from "../../components/ui/markdownComponents";
import { noteService } from "../../services/noteService";

import type { Note } from "../../types"; // Ajusta el path si tu index.ts re-exporta Note

type NoteEditorMode = "create" | "edit";

interface NoteEditorProps {
  mode: NoteEditorMode;
}

// Temporal: luego esto saldrá de tu tagService / store
const dummyTags = ["Trabajo", "Ideas", "Estudio", "Personal"];

const NoteEditor = ({ mode }: NoteEditorProps) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { darkMode, toggleDarkMode } = useSettingsStore();
  const { xs } = useBreakpoint();

  const isEdit = mode === "edit";
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Estado de la nota
  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(isEdit);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [previewMode, setPreviewMode] = useState<"edit" | "preview">("edit");

  // 🔁 Cargar nota si estamos editando
  useEffect(() => {
    if (!isEdit || !id) return;

    let cancelled = false;

    async function loadNote() {
      try {
        setIsLoading(true);
        const n = await noteService.get(id as string);
        if (!n) {
          alert("No se encontró la nota.");
          navigate("/app/notes");
          return;
        }
        if (!cancelled) {
          setNote(n);
          setTitle(n.title);
          setContent(n.content);
          setSelectedTags(n.tags ?? []);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) alert("Ocurrió un error al cargar la nota.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadNote();
    return () => {
      cancelled = true;
    };
  }, [isEdit, id, navigate]);

  // 🔖 Manejo de tags (local por ahora)
  function handleToggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  // 💾 Guardar nota (create / update)
  async function handleSave() {
    if (!title.trim() && !content.trim()) {
      const ok = confirm(
        "La nota está vacía. ¿Seguro que quieres guardarla igualmente?"
      );
      if (!ok) return;
    }

    try {
      setIsSaving(true);

      if (isEdit && id) {
        // UPDATE
        const updated = await noteService.update(id, {
          title,
          content,
          tags: selectedTags,
        });
        if (!updated) {
          alert("No se pudo actualizar la nota.");
          return;
        }
      } else {
        // CREATE
        const created = await noteService.create(title, content);
        // le agregamos tags si hay
        if (selectedTags.length > 0) {
          await noteService.setTags(created.id, selectedTags);
        }
      }

      navigate("/app/notes");
    } catch (err) {
      console.error(err);
      alert("Ocurrió un error al guardar la nota.");
    } finally {
      setIsSaving(false);
    }
  }

  // 🗑 Eliminar nota
  async function handleDelete() {
    if (!isEdit || !id) return;
    const ok = confirm("¿Eliminar esta nota? Esta acción no se puede deshacer.");
    if (!ok) return;

    try {
      setIsDeleting(true);
      await noteService.remove(id);
      navigate("/app/notes");
    } catch (err) {
      console.error(err);
      alert("Ocurrió un error al eliminar la nota.");
    } finally {
      setIsDeleting(false);
    }
  }

  function handleCancel() {
    navigate("/app/notes");
  }

  // Dentro del componente, después del estado de previewMode:
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Agregar este useEffect para detectar el scroll:
  useEffect(() => {
    function handleScroll() {
      setShowScrollTop(window.scrollY > 300);
    }

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Función para hacer scroll al top:
  function handleScrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function wrapSelection(before: string, after = before) {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;

    const selected = content.slice(start, end) || "texto";
    const beforeText = content.slice(0, start);
    const afterText = content.slice(end);

    const newValue = `${beforeText}${before}${selected}${after}${afterText}`;

    setContent(newValue);

    // Colocar el cursor al final del texto insertado
    const cursorPos = beforeText.length + before.length + selected.length + after.length;
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(cursorPos, cursorPos);
    });
  }

  function addPrefixToLines(prefix: string) {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;

    const beforeText = content.slice(0, start);
    const selection = content.slice(start, end);
    const afterText = content.slice(end);

    // Si no hay selección, aplicamos al “renglón actual”
    const selectionOrLine = selection || content.split("\n")[0];

    const lines = selectionOrLine.split("\n");
    const newLines = lines.map((line) =>
      line.startsWith(prefix) ? line : `${prefix}${line}`
    );

    const newSelection = newLines.join("\n");
    const newValue = `${beforeText}${newSelection}${afterText}`;

    setContent(newValue);

    const cursorPos = beforeText.length + newSelection.length;
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(cursorPos, cursorPos);
    });
  }


  // 🧠 Estado de carga
  if (isEdit && isLoading) {
    return ( 
      <section
        className={`min-h-screen flex flex-col ${
          darkMode
            ? "bg-linear-to-br from-black via-emerald-950 to-green-950"
            : "bg-linear-to-t from-sky-200 to-white"
        } transition`}
      >
        <div className="max-w-5xl mx-auto py-6 text-center text-sm opacity-80">
          Cargando nota...
        </div>
      </section>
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
            <p className="hidden sm:block text-lime-500 mt-1">
              Colecciona tus ideas y registralas
            </p>
          </div>
        </div>

        <div className="w-full flex justify-between gap-2 sm:gap-3">
          <div className="flex items-center max-sm:justify-between gap-2 sm:gap-3">
            <button
              onClick={handleCancel}
              className={`px-2 py-1 rounded-md text-sm font-semibold flex items-center gap-1 ${
                darkMode
                  ? "bg-gray-800 text-lime-300 ring-lime-700 hover:bg-gray-700 focus-visible:ring-lime-700 focus-visible:ring-offset-slate-900"
                  : "bg-emerald-800 text-emerald-50 ring-emerald-600 hover:bg-emerald-700 focus-visible:ring-green-700 focus-visible:ring-offset-green-900"
              } cursor-pointer focus:outline-none ring-1 focus-visible:ring-2 focus-visible:ring-offset-2`}
            >
              {xs? '← Volver' :'←'}
            </button>

            <div className="flex flex-col">
              <span className="text-xs text-white uppercase tracking-wide opacity-70">
                {isEdit ? `Editando nota [ID: ${id}]` : "Nueva nota"}
              </span>
            </div>
          </div>

          <div className="flex max-sm:justify-between gap-2 sm:gap-3">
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

            {isEdit && 
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                aria-label="Cambiar tema"
                className={`inline-flex items-center gap-1 p-1 rounded-md ${
                  darkMode ? 
                    "bg-red-600/20 text-red-200 border border-red-500 focus-visible:border-transparent focus-visible:ring-red-500 focus-visible:ring-offset-slate-900" : 
                    "bg-red-500 text-white hover:bg-red-600 focus-visible:ring-red-500 focus-visible:ring-offset-amber-900"
                  } cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2`}
              >
                {xs ? (isDeleting ? "Eliminando..." : "Eliminar") :
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="w-5 h-5">
                  <path d="M3 6h18" />
                  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /> 
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /> 
                  <line x1="9" y1="11" x2="9" y2="17" /> <line x1="12" y1="11" x2="12" y2="17" /> <line x1="15" y1="11" x2="15" y2="17" />
                </svg>
                }
              </button>
            }

            <button
              onClick={handleSave}
              disabled={isSaving}
              aria-label="Cambiar tema"
              className={`inline-flex items-center gap-1 p-1 rounded-md bg-amber-400 text-black hover:bg-amber-300 focus-visible:ring-amber-500 focus-visible:ring-offset-amber-900 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2`}
            >
              {xs ? "Guardar" :
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true" >
                  <path d="M5 3h11l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
                  <path d="M15 3v5H7V3" />
                  <rect x="7" y="13" width="10" height="6" rx="1" />
                </svg>
              }
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-1 lg:mx-2 xl:mx-auto my-1 sm:my-4 flex flex-col gap-4">
        {/* Zona principal del editor */}
        <div className="grid gap-2 md:gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {/* Columna izquierda: título + contenido */}
          <section
            className={`order-3 md:order-1 rounded-lg border p-1 md:p-2 lg:p-4 flex flex-col gap-3 ${
              darkMode ? "bg-black/30 border-amber-300/40" : "bg-white/30 border-emerald-900/30" 
            }`}
          >
            {/* Título */}
            <div>
              <p className="text-xs opacity-60">titulo:</p>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Escribe el título de tu nota..."
                className={`w-full text-xl md:text-2xl font-semibold bg-transparent outline-none placeholder:opacity-60 border-b pb-1
                  ${darkMode ? "border-white/50 text-amber-100" : "border-emerald-600 text-emerald-950"}`
                }
              />
            </div>

            {/* Tags */}
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="text-xs uppercase tracking-wide opacity-60">
                Etiquetas:
              </span>
              {dummyTags.map((tag) => {
                const isActive = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className={`px-2 py-1 rounded-full text-xs border transition ${
                      isActive
                        ? darkMode
                          ? "bg-amber-300 text-black border-amber-300"
                          : "bg-emerald-700 text-emerald-50 border-emerald-700"
                        : darkMode
                        ? "border-amber-300/40 text-amber-100/70 hover:border-amber-300"
                        : "border-emerald-700/40 text-emerald-900/70 hover:border-emerald-700"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
              <button
                type="button"
                className={`px-2 py-1 rounded-full text-xs border-dashed border ${
                  darkMode
                    ? "border-amber-300/50 text-amber-200/70"
                    : "border-emerald-700/50 text-emerald-900/70"
                }`}
              >
                + Etiquetas
              </button>
            </div>

            {/* Área de contenido / vista previa */}
            {previewMode === "edit" ? (
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escribe tu nota usando Markdown: títulos, listas, enlaces internos, etc..."
                className={`mt-2 min-h-[calc(100dvh-100px)] md:min-h-[340px] w-full resize-none rounded-md px-3 py-2 text-sm md:text-base outline-none border ${
                  darkMode
                    ? "bg-black/40 border-amber-300/20 text-amber-50 placeholder:text-amber-100/40"
                    : "bg-emerald-50 border-emerald-900/20 text-emerald-950 placeholder:text-emerald-900/40"
                }`}
              />
            ) : (
              <div
                className={`mt-2 min-h-[260px] md:min-h-[340px] w-full rounded-md px-3 py-2 text-sm md:text-base border overflow-auto prose prose-sm md:prose-base max-w-none ${
                  darkMode
                    ? "bg-black/40 border-amber-300/20 prose-invert"
                    : "bg-white border-emerald-900/20"
                } whitespace-pre-wrap`}
              >
                {content.trim() ? (
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm, remarkBreaks]}
                    components={markdownComponents}
                  >
                    {content}
                  </ReactMarkdown>
                ) : (
                  <p className="opacity-50">
                    No hay contenido aún. Escribe tu nota en el modo editor para
                    verla aquí con formato Markdown.
                  </p>
                )}
              </div>
            )}
          </section>
          
          {/* Toolbar: Editor / Preview Markdown */}
          <aside 
            className={`h-fit order-2 md:order-2 rounded-lg flex flex-col gap-2 px-2 py-1.5 text-xs border ${
              darkMode
                ? "bg-black/40 border-amber-300/40"
                : "bg-emerald-50 border-emerald-800/30"
            }`}
          >
            <div className="flex items-center gap-1">
              <span className="opacity-60 mr-1">Modo:</span>
              <button
                type="button"
                onClick={() => setPreviewMode("edit")}
                className={`px-2 py-1 rounded ${
                  previewMode === "edit"
                    ? darkMode
                      ? "bg-amber-300 text-black"
                      : "bg-emerald-700 text-emerald-50"
                    : "hover:bg-black/10"
                }`}
              >
                ✏️ Editar
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("preview")}
                className={`px-2 py-1 rounded ${
                  previewMode === "preview"
                    ? darkMode
                      ? "bg-amber-300 text-black"
                      : "bg-emerald-700 text-emerald-50"
                    : "hover:bg-black/10"
                }`}
              >
                👁 Vista previa
              </button>
            </div>

            <div className="flex items-center divide-x divide-slate-500 rounded border border-slate-500 gap-1 mb-1 w-full justify-between">
              {/* === Botones de formato real === */}
              <span className="opacity-60">Formato:</span>
              <button
                type="button"
                onClick={() => wrapSelection("**")}
                className="px-2 py-1 rounded hover:bg-black/10 font-bold"
              >
                B
              </button>
              <button
                type="button"
                onClick={() => wrapSelection("*")}
                className="px-2 py-1 rounded hover:bg-black/10 italic"
              >
                I
              </button>
              <button
                type="button"
                onClick={() => addPrefixToLines("- ")}
                className="px-2 py-1 rounded hover:bg-black/10"
              >
                • Lista
              </button>
              <button
                type="button"
                onClick={() => addPrefixToLines("1. ")}
                className="px-2 py-1 rounded hover:bg-black/10"
              >
                1. Lista
              </button>
              <button
                type="button"
                onClick={() => addPrefixToLines("# ")}
                className="px-2 py-1 rounded hover:bg-black/10"
              >
                H1
              </button>
              <button
                type="button"
                onClick={() => addPrefixToLines("## ")}
                className="px-2 py-1 rounded hover:bg-black/10"
              >
                H2
              </button>
            </div>

            <span className="opacity-60">Markdown: **negrita**, *cursiva*, `código`, - listas, # títulos...</span>
          </aside>

          {/* Columna derecha: metadata simple */}
          <aside className="order-1 md:order-3 flex flex-col gap-4">
            <div
              className={`rounded-lg border p-4 text-sm ${
                darkMode
                  ? "bg-black/30 border-amber-300/40 text-amber-50"
                  : "bg-white/30 border-emerald-900/30 text-emerald-900"
              }`}
            >
              <h2 className="text-xs uppercase tracking-wide opacity-70 mb-2">
                Detalles
              </h2>
              <ul className="space-y-1 text-xs">
                <li>
                  <span className="opacity-60">Estado:</span>{" "}
                  {title.trim() || content.trim()
                    ? "En edición"
                    : "Borrador vacío"}
                </li>
                {isEdit && note && (
                  <>
                    <li>
                      <span className="opacity-60">Creada:</span>{" "}
                      {new Date(note.createdAt).toLocaleString()}
                    </li>
                    <li>
                      <span className="opacity-60">Actualizada:</span>{" "}
                      {new Date(note.updatedAt).toLocaleString()}
                    </li>
                  </>
                )}
              </ul>
            </div>
          </aside>
        </div>
        {showScrollTop && <div className="h-14"></div>}
        {showScrollTop && 
          <button
            onClick={handleScrollTop}
            aria-label="Volver arriba"
            className={`fixed bottom-6 right-6 p-3 rounded-full shadow-lg transition z-50 ${
              darkMode
                ? "bg-amber-300 text-black hover:bg-amber-400"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="w-5 h-5"
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </button>
        }
      </main>
    </section>
  );
};

export default NoteEditor;

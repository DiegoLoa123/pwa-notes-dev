
// src/pages/NoteEditor.tsx
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

import { useBreakpoint } from "@/hooks/useBreakpoint";
import { timeAgo } from "@/utils/timeAgo";
import { useSettingsStore } from "@/store/useSettingsStore";
import { markDown } from "@/components/ui/utils/markDown";
import Boton from "@/components/ui/boton/Boton";
import { IcoArrowLeft, IcoTrash, IcoSave } from "@/assets/icons";
import { noteService } from "@/services/noteService";

import type { Note } from "@/types"; // Ajusta el path si tu index.ts re-exporta Note

type NoteEditorMode = "create" | "edit";

interface NoteEditorProps {
  mode: NoteEditorMode;
}

// Temporal: luego esto saldrá de tu tagService / store
const dummyTags = ["Trabajo", "Ideas", "Estudio", "Personal"];

const NoteEditor = ({ mode }: NoteEditorProps) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { darkMode } = useSettingsStore();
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
  const isPreviewMode = previewMode === "edit";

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
    <>
      <header
        className={`${
          darkMode ? "bg-black/30 border-amber-300/40 text-amber-50" : "bg-white/30 border-emerald-900/30 text-emerald-900"
        } rounded-b-lg border p-2 md:p-4 mx-0.5 lg:mx-2 xl:mx-4 text-sm`}
      >
        <div className="w-full flex justify-between gap-2 sm:gap-3">
          <section className="flex items-start max-sm:justify-between gap-2 sm:gap-3">
            <Boton 
              onClick={handleCancel} 
              aria-label="Cambiar tema"
              text={xs? 'Volver' :''}
              color="lime"
              size="xs"
              newStyleButton={{borderStyle:true, pxClass: 'px-1'}}
              icon={<IcoArrowLeft className="w-5 h-5" />}
            />

            <div className="flex flex-col">
              <span className="text-xs text-white uppercase tracking-wide opacity-70">
                {isEdit ? `Nota [ID: ${id}]` : "Nueva nota"}
              </span>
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
                      {timeAgo(note.createdAt)}
                    </li>
                    <li>
                      <span className="opacity-60">Actualizada:</span>{" "}
                      {timeAgo(note.updatedAt)}
                    </li>
                  </>
                )}
              </ul>
            </div>
          </section>

          <section className="flex flex-col justify-between">
            <div className="flex max-sm:justify-between gap-2 sm:gap-3">
              {isEdit && 
                <Boton 
                  onClick={handleDelete}
                  disabled={isDeleting}
                  aria-label="Cambiar tema"
                  text={xs? 'Volver' :''}
                  color="red"
                  size="xs"
                  newStyleButton={{borderStyle:true, pxClass: 'px-1'}}
                  icon={<IcoTrash className="w-5 h-5" />}
                />
              }

              <Boton 
                onClick={handleSave} 
                disabled={isSaving}
                aria-label="Cambiar tema"
                text={xs? 'Guardar' :''}
                color="sky"
                size="xs"
                icon={<IcoSave className="w-5 h-5" />}
              />
            </div>
            <div 
              onClick={() => setPreviewMode(isPreviewMode ? "preview" : "edit")}
              className="relative flex justify-between rounded-lg border border-yellow-500 bg-gray-900 p-0.5"
            >
              <span className={`select-none inline-flex items-center justify-center absolute top-0.5 bottom-0.5 w-1/2 rounded-md text-black bg-amber-300 transition-transform duration-200 ${ 
                isPreviewMode ? "translate-x-0" : "translate-x-[calc(100%-4px)]"}`}>
                {isPreviewMode ? xs? '✏️ Editar' :'✏️' : xs? '👁 Previa' :'👁'}
              </span>
              <Boton 
                aria-label="Cambiar tema"
                text={xs? '✏️ Editar' :'✏️'}
                color="dark"
                size="xs"
              />
              <Boton 
                aria-label="Cambiar tema"
                text={xs? '👁 Previa' :'👁'}
                color="dark"
                size="xs"
              />
            </div>
          </section>
        </div>
      </header>

      <main className="max-w-screen md:max-w-5xl mx-1 lg:mx-2 xl:mx-auto my-1 sm:my-4 flex flex-col gap-4">
        {/* Zona principal del editor */}
        <div className={`grid gap-2 md:gap-4 ${isPreviewMode && 'md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'}`}>
          {/* Columna izquierda: título + contenido */}
          <section
            className={`order-3 md:order-1 rounded-lg border p-1 md:p-2 lg:p-4 flex flex-col gap-3 ${
              darkMode ? "bg-black/30 border-amber-300/40" : "bg-white/30 border-emerald-900/30" 
            }`}
          >
            {/* Título */}
            <div>
              {isPreviewMode ? <>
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
              </>
              :
              <h1 className="font-semibold text-lg text-center">{title.trim() === '' ? 'no hay un titulo registrado' : title}</h1>
              }
            </div>

            {/* Área de contenido / vista previa */}
            {isPreviewMode ? (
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
                    components={markDown}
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
          {isPreviewMode && <aside 
            className={`h-fit order-2 md:order-2 rounded-lg flex flex-col gap-2 px-2 py-1.5 text-xs border ${
              darkMode
                ? "bg-black/40 border-amber-300/40"
                : "bg-emerald-50 border-emerald-800/30"
            }`}
          >
            <div className="flex items-center gap-1 mb-1 w-full justify-between">
              {/* === Botones de formato real === */}
              <span className="opacity-60">Formato:</span>
              <Boton 
                onClick={() => wrapSelection("**")}
                text="B" color="gray" size="xs" newStyleButton={{pxClass:'px-2'}}
              />
              <Boton 
                onClick={() => wrapSelection("*")}
                text="I" color="gray" size="xs" newStyleButton={{pxClass:'px-2'}} style={{fontFamily:'cursive',fontStyle:'italic'}}
              />
              <Boton 
                onClick={() => wrapSelection("- ")}
                text="• Lista" color="gray" size="xs" newStyleButton={{pxClass:'px-2'}}
              />
              <Boton 
                onClick={() => wrapSelection("1. ")}
                text="1. Lista" color="gray" size="xs" newStyleButton={{pxClass:'px-2'}}
              />
              <Boton 
                onClick={() => wrapSelection("# ")}
                text="H1" color="gray" size="xs" newStyleButton={{pxClass:'px-2'}}
              />
              <Boton 
                onClick={() => wrapSelection("## ")}
                text="H2" color="gray" size="xs" newStyleButton={{pxClass:'px-2'}}
              />
            </div>

            <span className="opacity-60">Markdown: **negrita**, *cursiva*, `código`, - listas, # títulos, ## títulos</span>
            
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
          </aside>}
        </div>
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
    </>
  );
};

export default NoteEditor;

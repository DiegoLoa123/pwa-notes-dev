//noteService.ts
import { generateId } from "../utils/autoId";
import { initDB } from "../db/indexedDbClient";
import type { Note, NoteHistoryEntry } from "../types/";

export interface NoteFilterOptions {
  tagId?: string;
  startDate?: number; // timestamp
  endDate?: number;   // timestamp
}

export const noteService = {
  // Crear nota nueva
  async create(
    title: string = "",
    content: string = ""
  ): Promise<Note> {
    const db = await initDB();
    const now = Date.now();

    const allNotes = await db.getAll("notes");
    const newNoteId = generateId(allNotes);

    const initialHistory: NoteHistoryEntry = {
      id: crypto.randomUUID(),
      contentSnapshot: content,
      timestamp: now,
    };

    const note: Note = {
      id: newNoteId.toString(),
      title,
      content,
      createdAt: now,
      updatedAt: now,
      tags: [],
      images: [],
      isLocked: false,
      history: [initialHistory],
    };

    await db.add("notes", note);
    return note;
  },

  // Obtener una nota por ID
  async get(id: string): Promise<Note | undefined> {
    const db = await initDB();
    return db.get("notes", id);
  },

  // Listar todas las notas (puedes ordenar luego en UI)
  async list(): Promise<Note[]> {
    const db = await initDB();
    return db.getAll("notes");
  },

  // Actualizar nota (mergeando datos)
  async update(id: string, data: Partial<Omit<Note, "id" | "history">>): Promise<Note | null> {
    const db = await initDB();
    const existing = await db.get("notes", id);
    if (!existing) return null;

    const now = Date.now();
    let newHistory = [...existing.history];

    // Si cambia el contenido, añadimos snapshot al historial
    if (typeof data.content === "string" && data.content !== existing.content) {
      const historyEntry: NoteHistoryEntry = {
        id: crypto.randomUUID(),
        contentSnapshot: data.content,
        timestamp: now,
      };
      newHistory = [...existing.history, historyEntry];
    }

    const updated: Note = {
      ...existing,
      ...data,
      updatedAt: now,
      history: newHistory,
    };

    await db.put("notes", updated);
    return updated;
  },

  // Eliminar nota
  async remove(id: string): Promise<void> {
    const db = await initDB();
    await db.delete("notes", id);
  },

  // Limpiar toda la base de datos (eliminar todas las notas)
  async clearAll(): Promise<void> {
    const db = await initDB();
    const allNotes = await db.getAll("notes");
    for (const note of allNotes) {
      await db.delete("notes", note.id);
    }
  },

  // Buscar por texto (título + contenido)
  async search(text: string): Promise<Note[]> {
    const db = await initDB();
    const all = await db.getAll("notes");
    const t = text.trim().toLowerCase();
    if (!t) return all;

    return all.filter((note) =>
      note.title.toLowerCase().includes(t) ||
      note.content.toLowerCase().includes(t)
    );
  },

  // Filtrar usando índices (por tag y por rango de fechas)
  async filter(options: NoteFilterOptions): Promise<Note[]> {
    const db = await initDB();
    let notes: Note[] = [];

    // Si hay tagId, aprovechamos el índice "by_tag"
    if (options.tagId) {
      notes = await db.getAllFromIndex("notes", "by_tag", options.tagId);
    } else {
      notes = await db.getAll("notes");
    }

    if (options.startDate) {
      notes = notes.filter((n) => n.updatedAt >= options.startDate!);
    }

    if (options.endDate) {
      notes = notes.filter((n) => n.updatedAt <= options.endDate!);
    }

    return notes;
  },

  // Asignar tags (reemplaza el arreglo completo)
  async setTags(id: string, tagIds: string[]): Promise<Note | null> {
    const db = await initDB();
    const note = await db.get("notes", id);
    if (!note) return null;

    note.tags = [...new Set(tagIds)];
    note.updatedAt = Date.now();

    await db.put("notes", note);
    return note;
  },

  // Agregar una sola etiqueta (si no existe ya)
  async addTag(id: string, tagId: string): Promise<Note | null> {
    const db = await initDB();
    const note = await db.get("notes", id);
    if (!note) return null;

    if (!note.tags.includes(tagId)) {
      note.tags.push(tagId);
      note.updatedAt = Date.now();
      await db.put("notes", note);
    }

    return note;
  },

  // Quitar una etiqueta
  async removeTag(id: string, tagId: string): Promise<Note | null> {
    const db = await initDB();
    const note = await db.get("notes", id);
    if (!note) return null;

    note.tags = note.tags.filter((t) => t !== tagId);
    note.updatedAt = Date.now();

    await db.put("notes", note);
    return note;
  },

  // Adjuntar imagen
  async addImage(
    id: string,
    image: Note["images"][number]
  ): Promise<Note | null> {
    const db = await initDB();
    const note = await db.get("notes", id);
    if (!note) return null;

    note.images = [...note.images, image];
    note.updatedAt = Date.now();

    await db.put("notes", note);
    return note;
  },

  // Eliminar una imagen por id
  async removeImage(id: string, imageId: string): Promise<Note | null> {
    const db = await initDB();
    const note = await db.get("notes", id);
    if (!note) return null;

    note.images = note.images.filter((img) => img.id !== imageId);
    note.updatedAt = Date.now();

    await db.put("notes", note);
    return note;
  },

  // Bloquear/desbloquear una nota individual
  async setLocked(id: string, locked: boolean): Promise<Note | null> {
    const db = await initDB();
    const note = await db.get("notes", id);
    if (!note) return null;

    note.isLocked = locked;
    note.updatedAt = Date.now();
    await db.put("notes", note);

    return note;
  },

  // 🔁 UNDO: volver al snapshot anterior
  async undo(id: string): Promise<Note | null> {
    const db = await initDB();
    const note = await db.get("notes", id);
    if (!note) return null;

    if (note.history.length <= 1) {
      // no hay más a qué volver
      return note;
    }

    // quitamos el último snapshot
    note.history.pop();

    const lastSnapshot = note.history[note.history.length - 1];
    note.content = lastSnapshot.contentSnapshot;
    note.updatedAt = Date.now();

    await db.put("notes", note);
    return note;
  },

  // 🔁 (Opcional) obtener historial completo para UI (por si quieres un "time travel")
  async getHistory(id: string): Promise<NoteHistoryEntry[] | null> {
    const db = await initDB();
    const note = await db.get("notes", id);
    if (!note) return null;
    return note.history;
  },
};

// src/store/useNotesStore.ts
import { create } from "zustand";
import { noteService } from "../services/noteService";
import type { Note } from "../types";

interface NotesState {
  notes: Note[];
  isLoading: boolean;
  error: string | null;

  loadNotes: () => Promise<void>;
  refresh: () => Promise<void>;

  getNoteById: (id: string) => Note | undefined;
  addNoteToState: (note: Note) => void;
  updateNoteInState: (note: Note) => void;
  removeNoteFromState: (id: string) => void;
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  isLoading: false,
  error: null,

  async loadNotes() {
    set({ isLoading: true, error: null });
    try {
      const list = await noteService.list();
      // Ordenar de más reciente a más antigua
      list.sort((a, b) => b.updatedAt - a.updatedAt);
      set({ notes: list });
    } catch (error) {
      console.error("[useNotesStore] loadNotes error", error);
      set({ error: "No se pudieron cargar las notas" });
    } finally {
      set({ isLoading: false });
    }
  },

  async refresh() {
    await get().loadNotes();
  },

  getNoteById(id) {
    return get().notes.find((n) => n.id === id);
  },

  addNoteToState(note) {
    set((state) => ({
      notes: [note, ...state.notes.filter((n) => n.id !== note.id)],
    }));
  },

  updateNoteInState(note) {
    set((state) => ({
      notes: state.notes.map((n) => (n.id === note.id ? note : n)),
    }));
  },

  removeNoteFromState(id) {
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
    }));
  },
}));

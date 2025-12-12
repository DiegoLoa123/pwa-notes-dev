// db/indexedDbClient.ts
import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Note, Tag, Settings } from "../types";

interface NotesPlusDB extends DBSchema {
  notes: {
    key: string;
    value: Note;
    indexes: {
      by_title: string;
      by_updated: number;
      by_created: number;
      by_tag: string; // multiEntry
    };
  };
  tags: {
    key: string;
    value: Tag;
    indexes: { by_name: string };
  };
  settings: {
    key: string;
    value: Settings;
  };
}

let dbPromise: Promise<IDBPDatabase<NotesPlusDB>>;
export function initDB() {
  if (!dbPromise) {
    dbPromise = openDB<NotesPlusDB>("notesplus-db", 1, {
      upgrade(db) {
        // NOTES store
        const notesStore = db.createObjectStore("notes", {
          keyPath: "id",
        });

        notesStore.createIndex("by_title", "title");
        notesStore.createIndex("by_updated", "updatedAt");
        notesStore.createIndex("by_created", "createdAt");
        notesStore.createIndex("by_tag", "tags", { multiEntry: true });

        // TAGS store
        const tagsStore = db.createObjectStore("tags", {
          keyPath: "id",
        });

        tagsStore.createIndex("by_name", "name");

        // SETTINGS store
        db.createObjectStore("settings", {
          keyPath: "id",
        });
      },
    });
  }
  return dbPromise;
}

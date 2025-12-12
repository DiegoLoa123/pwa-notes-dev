export interface NoteImage {
  id: string;
  type: "local" | "url";
  path: string; // blob local o URL externa
  createdAt: number;
}

export interface NoteHistoryEntry {
  id: string;
  contentSnapshot: string;
  timestamp: number;
}

export interface Note {
  id: string; // uuid v4
  title: string;
  content: string; // markdown / html / json
  createdAt: number; // timestamp
  updatedAt: number; // timestamp

  tags: string[]; // IDs de Tag
  images: NoteImage[]; // array estructurado

  isLocked: boolean; // si requiere PIN para abrir
  history: NoteHistoryEntry[]; // mínimo viable
}
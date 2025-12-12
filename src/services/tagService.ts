// src/services/tagService.ts
import { generateId } from "../utils/autoId";
import { initDB } from "../db/indexedDbClient";
import type { Tag } from "../types";

export const tagService = {
  async create(
    name: string,
    color: string = "#FF5722",
    icon?: string
  ): Promise<Tag> {
    const db = await initDB();
    const allTags = await db.getAll("tags");
    const newTagId = generateId(allTags);

    const tag: Tag = {
      id: newTagId.toString(),
      name,
      color,
      icon,
      createdAt: Date.now(),
    };

    await db.add("tags", tag);
    return tag;
  },

  async list(): Promise<Tag[]> {
    const db = await initDB();
    return db.getAll("tags");
  },

  async get(id: string): Promise<Tag | undefined> {
    const db = await initDB();
    return db.get("tags", id);
  },

  async update(id: string, data: Partial<Omit<Tag, "id" | "createdAt">>): Promise<Tag | null> {
    const db = await initDB();
    const existing = await db.get("tags", id);
    if (!existing) return null;

    const updated: Tag = {
      ...existing,
      ...data,
    };

    await db.put("tags", updated);
    return updated;
  },

  async remove(id: string): Promise<void> {
    const db = await initDB();
    await db.delete("tags", id);
  },

  // Buscar por nombre usando el índice "by_name"
  async findByName(name: string): Promise<Tag[]> {
    const db = await initDB();
    const all = await db.getAll("tags");
    const n = name.toLowerCase();

    return all.filter((tag) => tag.name.toLowerCase().includes(n));
  },
};

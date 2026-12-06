"use client";

import { useSyncExternalStore } from "react";
import type { CitedArticle, SearchMode } from "@mawil/shared";

/**
 * «مساحتي»: ما يحفظه المستخدم من أبحاث ونصوص ومستندات وملاحظات.
 * تُحفظ الآن في المتصفح، وتنتقل إلى الحساب عند فتح الحسابات (نفس الشكل).
 */
export interface SavedConversation {
  id: string;
  title: string;
  mode: SearchMode;
  scope: string;
  country: string;
  turns: { role: "user" | "assistant"; content: string; articles?: CitedArticle[] }[];
  savedAt: number;
}
export interface SavedText extends CitedArticle {
  savedAt: number;
}
export interface SavedDocument {
  id: string;
  name: string;
  mediaType: string;
  /** الحجم بالبايت تقريباً (المحتوى نفسه لا يُخزَّن) */
  size: number;
  savedAt: number;
}
export interface Note {
  id: string;
  title: string;
  body: string;
  /** ربط اختياري بمادة أو بحث */
  ref?: { kind: "text" | "conversation"; id: string; label: string };
  updatedAt: number;
}
export interface Workspace {
  conversations: SavedConversation[];
  texts: SavedText[];
  documents: SavedDocument[];
  notes: Note[];
}

const KEY = "mawil:workspace:v1";
const EMPTY: Workspace = { conversations: [], texts: [], documents: [], notes: [] };
const listeners = new Set<() => void>();
let cache: Workspace | null = null;

function read(): Workspace {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Workspace>) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: Workspace) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // المساحة ممتلئة: نبقي النسخة في الذاكرة
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useWorkspace(): Workspace {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const workspace = {
  get: read,
  saveConversation(c: Omit<SavedConversation, "savedAt">) {
    const w = read();
    write({ ...w, conversations: [{ ...c, savedAt: Date.now() }, ...w.conversations.filter((x) => x.id !== c.id)] });
  },
  toggleText(a: CitedArticle) {
    const w = read();
    const has = w.texts.some((t) => t.id === a.id);
    write({
      ...w,
      texts: has ? w.texts.filter((t) => t.id !== a.id) : [{ ...a, savedAt: Date.now() }, ...w.texts],
    });
  },
  hasText: (id: string) => read().texts.some((t) => t.id === id),
  saveDocument(d: Omit<SavedDocument, "id" | "savedAt">) {
    const w = read();
    if (w.documents.some((x) => x.name === d.name && x.size === d.size)) return;
    write({ ...w, documents: [{ ...d, id: uid(), savedAt: Date.now() }, ...w.documents] });
  },
  upsertNote(n: Omit<Note, "updatedAt">) {
    const w = read();
    write({ ...w, notes: [{ ...n, updatedAt: Date.now() }, ...w.notes.filter((x) => x.id !== n.id)] });
  },
  remove(kind: keyof Workspace, id: string) {
    const w = read();
    write({ ...w, [kind]: (w[kind] as { id: string }[]).filter((x) => x.id !== id) });
  },
};

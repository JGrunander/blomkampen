import { validatePackage, type ContentPackage } from './validation';

const LEGACY_KEY = 'blomkampen.content.draft.v1';
const DATABASE = 'blomkampen-content-editor';
const STORE = 'drafts';
const DRAFT_KEY = 'current';

export interface EditorDraft {
  bank: ContentPackage;
  baseRevision: number;
}

interface StoredDraft {
  token: string;
  draft: EditorDraft | null;
}

export interface LoadedEditorDraft {
  token: string | null;
  draft: EditorDraft | null;
}

export class EditorDraftConflict extends Error {}

function openDraftDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Content editor database is blocked'));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) {
        database.close();
        return;
      }
      database.onversionchange = () => database.close();
      resolve(database);
    };
  });
}

function readLegacyDraft(): EditorDraft | null {
  try {
    const saved = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? 'null');
    const bank = saved?.bank ?? saved;
    if (!validatePackage(bank).valid) return null;
    return { bank, baseRevision: saved?.baseRevision ?? bank.revision ?? 1 };
  } catch {
    return null;
  }
}

export async function loadEditorDraft(): Promise<LoadedEditorDraft> {
  const database = await openDraftDatabase();
  try {
    const saved = await new Promise<StoredDraft | undefined>((resolve, reject) => {
      const request = database.transaction(STORE).objectStore(STORE).get(DRAFT_KEY);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (saved !== undefined) return saved;
    return { token: null, draft: readLegacyDraft() };
  } finally {
    database.close();
  }
}

export async function writeEditorDraft(
  draft: EditorDraft | null,
  expectedToken: string | null,
): Promise<string> {
  const token = crypto.randomUUID();
  const database = await openDraftDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE, 'readwrite');
      const store = transaction.objectStore(STORE);
      const request = store.get(DRAFT_KEY);
      let abortReason: unknown;
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(abortReason ?? transaction.error);
      request.onsuccess = () => {
        const current: StoredDraft | undefined = request.result;
        if ((current?.token ?? null) !== expectedToken) {
          abortReason = new EditorDraftConflict();
          transaction.abort();
          return;
        }
        try {
          store.put({ token, draft } satisfies StoredDraft, DRAFT_KEY);
        } catch (error) {
          abortReason = error;
          transaction.abort();
        }
      };
    });
  } finally {
    database.close();
  }
  if (draft === null) {
    // Keep an explicit empty record so a legacy draft cannot return after a reset.
    try { localStorage.removeItem(LEGACY_KEY); } catch { /* The empty record takes precedence. */ }
  }
  return token;
}

import type { ContentPackage } from './validation';

// Full editable banks outgrow localStorage. Keep revisions and the bank together
// in a single IndexedDB transaction, and acknowledge saves only after commit.
export const LEGACY_DRAFT_KEY = 'blomkampen.content.draft.v1';
export const DRAFT_DB = 'blomkampen.content.drafts';
export const DRAFT_STORE = 'drafts';
export const DRAFT_ID = 'current';
export interface StoredDraft { baseRevision: number; bank: ContentPackage }

function openDraftDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DRAFT_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(DRAFT_STORE))
        request.result.createObjectStore(DRAFT_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Draft database blocked'));
  });
}

async function transaction<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDraftDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(DRAFT_STORE, mode);
      const request = operation(tx.objectStore(DRAFT_STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error ?? request.error ?? new Error('Draft transaction aborted'));
      tx.onerror = () => reject(tx.error ?? request.error ?? new Error('Draft transaction failed'));
    });
  } finally { db.close(); }
}

export const readStoredDraft = () => transaction<StoredDraft | undefined>('readonly', store => store.get(DRAFT_ID));
export const writeStoredDraft = (draft: StoredDraft) => transaction('readwrite', store => store.put(draft, DRAFT_ID));
export const clearStoredDraft = () => transaction('readwrite', store => store.delete(DRAFT_ID));

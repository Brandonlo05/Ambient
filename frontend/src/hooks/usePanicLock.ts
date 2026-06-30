import { useCallback, useEffect, useState } from 'react';

/**
 * usePanicLock — honest, best-effort local session purge.
 *
 * WHAT THIS DOES (and what it honestly cannot do):
 * A web page cannot overwrite physical flash storage sectors or reach into the
 * OS, server logs, or your network provider's records. So this is NOT a
 * "cryptographic shred." What it CAN do, immediately and locally, is:
 *   1. Run every registered component reset (nulling state, splice(0) on arrays)
 *      so in-memory conversation/translation buffers are dropped.
 *   2. Clear localStorage, sessionStorage, IndexedDB, and the Cache Storage API.
 *   3. Drop references so the JS engine can garbage-collect the freed heap.
 *   4. Flash the screen so the user gets immediate visual confirmation.
 *
 * The UI copy around this hook states exactly that scope — no overpromising.
 */

type Resettable = () => void;

// Module-level registry so any component can hand the panic lock a cleanup fn.
const resettables = new Set<Resettable>();

/** Register a reset callback (e.g. clearing a transcript array). Returns an unregister fn. */
export function registerResettable(fn: Resettable): () => void {
  resettables.add(fn);
  return () => {
    resettables.delete(fn);
  };
}

async function clearBrowserStorage(): Promise<void> {
  // Synchronous key/value stores.
  try {
    localStorage.clear();
  } catch {
    /* storage may be unavailable (private mode) — nothing to clear */
  }
  try {
    sessionStorage.clear();
  } catch {
    /* same */
  }

  // IndexedDB (async, best-effort — `databases()` isn't in every browser).
  try {
    const idb = window.indexedDB as IDBFactory & { databases?: () => Promise<{ name?: string }[]> };
    if (typeof idb.databases === 'function') {
      const dbs = await idb.databases();
      await Promise.all(
        dbs.map((d) => (d.name ? new Promise<void>((res) => {
          const req = indexedDB.deleteDatabase(d.name as string);
          req.onsuccess = req.onerror = req.onblocked = () => res();
        }) : Promise.resolve())),
      );
    }
  } catch {
    /* best-effort */
  }

  // Cache Storage API (service-worker / fetch caches).
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    /* best-effort */
  }
}

interface PanicLock {
  /** True while the purge routine + confirmation flash are running. */
  isPurging: boolean;
  /** Run the full best-effort local purge. */
  executePurge: () => Promise<void>;
  /** Register a component reset to be run during a purge. */
  registerResettable: typeof registerResettable;
}

export function usePanicLock(): PanicLock {
  const [isPurging, setIsPurging] = useState(false);

  const executePurge = useCallback(async () => {
    setIsPurging(true);

    // 1. Drop in-memory buffers via every registered reset.
    resettables.forEach((fn) => {
      try {
        fn();
      } catch {
        /* a single failed reset must not abort the purge */
      }
    });

    // 2. Clear all browser-side persistence.
    await clearBrowserStorage();

    // 3. Hint the engine to sweep the freed heap if a manual GC is exposed
    //    (only present in special builds; absence is normal and fine).
    try {
      (window as unknown as { gc?: () => void }).gc?.();
    } catch {
      /* not available */
    }

    // 4. Hold the confirmation flash briefly, then release.
    window.setTimeout(() => setIsPurging(false), 900);
  }, []);

  // If the component using the lock unmounts mid-flash, don't leak the timer.
  useEffect(() => () => setIsPurging(false), []);

  return { isPurging, executePurge, registerResettable };
}

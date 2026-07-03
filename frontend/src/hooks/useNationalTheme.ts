import { useCallback, useState } from 'react';
import { isNationId, NATION_THEMES, type NationId, type NationTheme } from '../data/nationalThemes';

const STORAGE_KEY = 'ambient-nation';

function readStoredNation(): NationId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && isNationId(stored)) return stored;
  } catch {
    /* storage unavailable (private mode) — fall through to default */
  }
  return 'default';
}

interface NationalTheme {
  nation: NationTheme;
  setNation: (id: NationId) => void;
  nations: readonly NationTheme[];
}

/**
 * National customization engine. Holds the selected nation, persists it to
 * localStorage (which the Panic Lock purge intentionally clears — theme choice
 * is user-identifying data), and exposes the palette for the blend layer.
 */
export function useNationalTheme(): NationalTheme {
  const [nationId, setNationId] = useState<NationId>(readStoredNation);

  const setNation = useCallback((id: NationId) => {
    setNationId(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* best-effort persistence only */
    }
  }, []);

  const nation = NATION_THEMES.find((n) => n.id === nationId) ?? NATION_THEMES[0];

  return { nation, setNation, nations: NATION_THEMES };
}

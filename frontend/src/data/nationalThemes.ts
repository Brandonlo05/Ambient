/**
 * National theme palette for the customization engine.
 *
 * Each nation contributes TWO muted, desaturated hues (never full flag
 * saturation) rendered as soft radial auras BEHIND the obsidian glass — an
 * integrated luxury blend, not a flag repaint. Colors are stored as
 * "r g b" triplets so they can drive rgb(<triplet> / alpha) gradients.
 */

export type NationId =
  | 'default'
  | 'mx'
  | 'us'
  | 'gt'
  | 'sv'
  | 'hn'
  | 'cu'
  | 'do'
  | 'co'
  | 've'
  | 'pe'
  | 'ph'
  | 'vn'
  | 'kr'
  | 'cn';

export interface NationTheme {
  id: NationId;
  /** Flag emoji chip label (◆ for the obsidian default). */
  flag: string;
  name: string;
  /** Top aura color as an "r g b" triplet. */
  a: string;
  /** Bottom aura color as an "r g b" triplet. */
  b: string;
  /** Aura strength — default obsidian sits slightly quieter. */
  opacity: number;
}

export const NATION_THEMES: NationTheme[] = [
  { id: 'default', flag: '◆', name: 'Obsidian', a: '203 165 106', b: '203 165 106', opacity: 0.1 },
  { id: 'mx', flag: '🇲🇽', name: 'México', a: '0 104 71', b: '160 32 44', opacity: 0.12 },
  { id: 'us', flag: '🇺🇸', name: 'United States', a: '60 89 156', b: '150 40 52', opacity: 0.12 },
  { id: 'gt', flag: '🇬🇹', name: 'Guatemala', a: '73 151 208', b: '73 151 208', opacity: 0.12 },
  { id: 'sv', flag: '🇸🇻', name: 'El Salvador', a: '15 71 175', b: '15 71 175', opacity: 0.12 },
  { id: 'hn', flag: '🇭🇳', name: 'Honduras', a: '0 115 175', b: '0 115 175', opacity: 0.12 },
  { id: 'cu', flag: '🇨🇺', name: 'Cuba', a: '0 66 137', b: '160 32 44', opacity: 0.12 },
  { id: 'do', flag: '🇩🇴', name: 'República Dominicana', a: '0 45 98', b: '160 32 44', opacity: 0.12 },
  { id: 'co', flag: '🇨🇴', name: 'Colombia', a: '196 154 0', b: '0 56 147', opacity: 0.12 },
  { id: 've', flag: '🇻🇪', name: 'Venezuela', a: '196 154 0', b: '0 36 125', opacity: 0.12 },
  { id: 'pe', flag: '🇵🇪', name: 'Perú', a: '170 30 45', b: '170 30 45', opacity: 0.12 },
  { id: 'ph', flag: '🇵🇭', name: 'Philippines', a: '0 56 168', b: '200 16 46', opacity: 0.12 },
  { id: 'vn', flag: '🇻🇳', name: 'Việt Nam', a: '180 30 30', b: '196 154 0', opacity: 0.12 },
  { id: 'kr', flag: '🇰🇷', name: '한국', a: '0 71 160', b: '170 30 45', opacity: 0.12 },
  { id: 'cn', flag: '🇨🇳', name: '中国', a: '190 30 30', b: '196 154 0', opacity: 0.12 },
];

export function isNationId(value: string): value is NationId {
  return NATION_THEMES.some((n) => n.id === value);
}

/** Latin-American nations — gate the "Ambiente" brand localization on these. */
const LATINO_NATIONS: ReadonlySet<NationId> = new Set<NationId>([
  'mx',
  'gt',
  'sv',
  'hn',
  'cu',
  'do',
  'co',
  've',
  'pe',
]);

export function isLatinoNation(id: NationId): boolean {
  return LATINO_NATIONS.has(id);
}

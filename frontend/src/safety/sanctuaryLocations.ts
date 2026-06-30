/**
 * Sanctuary map data.
 *
 * HONESTY NOTE: The U.S. "protected areas" / "sensitive locations" enforcement
 * policy (which had limited ICE activity near clinics, schools, and places of
 * worship) was RESCINDED in January 2025. Appearing on this map is therefore
 * NOT a guarantee of safety or a legally protected zone. These are community
 * locations shown for orientation only. The map coordinates here are stylized
 * sample points for the HUD, not live geolocation of real facilities.
 */

export type SanctuaryKind = 'clinic' | 'school' | 'worship' | 'legal-aid';

export interface SanctuaryPlace {
  id: string;
  name: string;
  kind: SanctuaryKind;
  /** Stylized map position as a 0–100 percentage of the HUD canvas. */
  x: number;
  y: number;
  /** Honest, location-type-specific note. */
  note: string;
}

export const SANCTUARY_DISCLAIMER =
  'The federal “protected areas” policy was rescinded in 2025. These pins are for orientation only and are NOT a guarantee of safety or a legally protected zone.';

export const SANCTUARY_PLACES: SanctuaryPlace[] = [
  {
    id: 'clinic-1',
    name: 'Community Health Clinic',
    kind: 'clinic',
    x: 28,
    y: 34,
    note: 'Care is available regardless of immigration status. EMTALA requires emergency treatment.',
  },
  {
    id: 'school-1',
    name: 'Public Elementary School',
    kind: 'school',
    x: 64,
    y: 26,
    note: 'Plyler v. Doe protects every child’s right to K-12 public education regardless of status.',
  },
  {
    id: 'worship-1',
    name: 'St. Mary’s Parish',
    kind: 'worship',
    x: 46,
    y: 58,
    note: 'A place of worship. Many congregations offer accompaniment and rapid-response contacts.',
  },
  {
    id: 'legal-1',
    name: 'Immigrant Legal Aid Office',
    kind: 'legal-aid',
    x: 75,
    y: 66,
    note: 'Free/low-cost immigration counsel. Verify representatives are accredited (DOJ / state bar).',
  },
  {
    id: 'clinic-2',
    name: 'Family Wellness Center',
    kind: 'clinic',
    x: 18,
    y: 72,
    note: 'Sliding-scale care. You may decline to discuss immigration status with medical staff.',
  },
];

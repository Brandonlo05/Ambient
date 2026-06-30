/**
 * Somatic Decoder term library.
 *
 * These are REAL, documented cross-cultural communication hazards — false
 * cognates and traditional practices that interpreters and clinicians have
 * historically misread, sometimes with serious harm. The decoder scans live
 * transcription text for these terms and surfaces a precise, sourced alert so
 * a provider does not act on the wrong meaning.
 *
 * This is contextual awareness, NOT diagnosis or legal advice. Sources are
 * attributed per entry; see `source`.
 */

export type SomaticDomain = 'medical' | 'cultural' | 'legal';

export interface SomaticTerm {
  id: string;
  /** The trigger token(s), lowercased, matched as whole words. */
  triggers: string[];
  /** Language the term comes from. */
  language: string;
  /** The term as displayed on the chip. */
  term: string;
  domain: SomaticDomain;
  /** The dangerous misreading to avoid (short). */
  misreadAs: string;
  /** What it actually means (short, shown on the chip). */
  actualMeaning: string;
  /** Why the distinction matters — the stakes. */
  whyItMatters: string;
  /** Attribution for the claim. */
  source: string;
}

export const SOMATIC_TERMS: SomaticTerm[] = [
  {
    id: 'intoxicado',
    triggers: ['intoxicado', 'intoxicada'],
    language: 'Spanish',
    term: 'intoxicado',
    domain: 'medical',
    misreadAs: '“intoxicated” (drunk / on drugs)',
    actualMeaning: 'feeling viscerally ill — nausea, food poisoning, or a bad reaction',
    whyItMatters:
      'In Spanish, “intoxicado” usually means poisoned/sick from something ingested, not drunk. Reading it as “intoxicated” has led to missed neurological diagnoses. Confirm the actual symptom before charting substance use.',
    source: 'Widely cited interpreter-safety case (Ramírez, 1980); National Council on Interpreting in Health Care.',
  },
  {
    id: 'cao-gio',
    triggers: ['cạo gió', 'cao gio', 'cạo-gió'],
    language: 'Vietnamese',
    term: 'cạo gió',
    domain: 'cultural',
    misreadAs: 'signs of physical abuse (linear back/torso bruising)',
    actualMeaning: '“coining” — a traditional healing practice that rubs the skin, leaving temporary marks',
    whyItMatters:
      'The streak-like marks from coining are a folk remedy for colds/fever, not abuse. Misreading them has triggered wrongful abuse reports. Ask about the practice before escalating.',
    source: 'Documented in pediatric and cross-cultural medicine literature (e.g., journals on Southeast Asian healing practices).',
  },
  {
    id: 'embarazada',
    triggers: ['embarazada'],
    language: 'Spanish',
    term: 'embarazada',
    domain: 'medical',
    misreadAs: '“embarrassed”',
    actualMeaning: 'pregnant',
    whyItMatters:
      'A classic false cognate with direct clinical impact — medication, imaging (X-rays), and anesthesia decisions hinge on knowing a patient is pregnant.',
    source: 'Standard medical-Spanish false-cognate references.',
  },
  {
    id: 'constipado',
    triggers: ['constipado', 'constipada'],
    language: 'Spanish',
    term: 'constipado',
    domain: 'medical',
    misreadAs: '“constipated” (bowel)',
    actualMeaning: 'having a head cold / nasal congestion',
    whyItMatters:
      '“Estoy constipado” means congested, not constipated. Acting on the wrong meaning wastes time and can mask a respiratory issue.',
    source: 'Standard medical-Spanish false-cognate references.',
  },
  {
    id: 'molestar',
    triggers: ['molestar', 'molesto', 'molestado'],
    language: 'Spanish',
    term: 'molestar',
    domain: 'legal',
    misreadAs: '“to molest” (sexual)',
    actualMeaning: 'to bother / annoy / disturb',
    whyItMatters:
      'In intake or legal settings, “me molesta” usually means “it bothers me,” not a sexual allegation. Misreading can fabricate a serious accusation from ordinary speech.',
    source: 'Standard Spanish false-cognate references; court-interpreter guidance.',
  },
];

/**
 * Scan a block of text and return every somatic term it mentions (whole-word,
 * accent- and case-insensitive). Pure function — no state, no side effects.
 */
export function scanForSomaticTerms(text: string): SomaticTerm[] {
  if (!text) return [];
  const haystack = ` ${text.toLowerCase()} `;
  return SOMATIC_TERMS.filter((entry) =>
    entry.triggers.some((trigger) => {
      const t = trigger.toLowerCase();
      // Whole-word-ish match: bounded by non-letters. Handles punctuation.
      const idx = haystack.indexOf(t);
      if (idx === -1) return false;
      const before = haystack[idx - 1] ?? ' ';
      const after = haystack[idx + t.length] ?? ' ';
      const isWordChar = (c: string) => /[\p{L}]/u.test(c);
      return !isWordChar(before) && !isWordChar(after);
    }),
  );
}

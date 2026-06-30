/**
 * Curated content for the Zero-Trace Navigator.
 *
 * DESIGN DECISION (honesty + safety): this navigator does NOT call a live LLM.
 * An AI that invents immigration "pathways" can hallucinate and get a vulnerable
 * person detained or deported. Instead it answers from a small, vetted set of
 * general-information topics adapted from public legal-aid materials, always
 * ending in "talk to a licensed attorney" with real referral channels.
 *
 * Because every answer is on-device static content, the navigator genuinely
 * sends NOTHING over the network — which is what lets its privacy badge be true.
 */

export interface LegalTopic {
  id: string;
  /** Short prompts the user can tap, written the way they'd ask. */
  question: string;
  /** General, sourced information — never case-specific advice. */
  answer: string;
  /** Keywords for the free-text matcher. */
  keywords: string[];
}

export const LEGAL_NAV_DISCLAIMER =
  'General information only — not legal advice, and not a substitute for a licensed immigration attorney. Answers come from on-device reference content; nothing you type here leaves this device.';

export const LEGAL_REFERRALS: { label: string; detail: string }[] = [
  { label: 'Find accredited help', detail: 'immigrationadvocates.org/legaldirectory — searchable directory of nonprofit legal providers.' },
  { label: 'Know-Your-Rights', detail: 'ACLU & ILRC publish free red-card scripts in many languages.' },
  { label: 'Verify a representative', detail: 'Confirm attorneys with the state bar; confirm non-attorneys are DOJ-accredited.' },
];

export const LEGAL_TOPICS: LegalTopic[] = [
  {
    id: 'silent',
    question: 'What can I say if I’m stopped or questioned?',
    answer:
      'In general you have the right to remain silent and the right to speak to a lawyer. You can say “I am exercising my right to remain silent” and “I want to speak to a lawyer.” You generally do not have to discuss your immigration status, birthplace, or how you entered. Carry a know-your-rights card if you have one.',
    keywords: ['stopped', 'questioned', 'police', 'ice', 'silent', 'say', 'rights', 'detained'],
  },
  {
    id: 'door',
    question: 'Officers are at my home — do I open the door?',
    answer:
      'You generally do not have to open the door. Ask officers to slide any warrant under the door. A judicial warrant is signed by a judge and names your address; an administrative ICE form (I-200 / I-205) is signed by an officer and does not by itself authorize entry. You can say “I do not consent to entry without a judicial warrant signed by a judge.”',
    keywords: ['door', 'home', 'house', 'warrant', 'enter', 'raid', 'judicial', 'i-200', 'i-205'],
  },
  {
    id: 'sign',
    question: 'Should I sign documents they give me?',
    answer:
      'Be careful. Signing can give up rights, including the right to a hearing. In general you can decline to sign anything until you have spoken with a lawyer: “I will not sign anything until I speak with my attorney.” Ask for copies of any papers.',
    keywords: ['sign', 'document', 'paper', 'form', 'voluntary', 'departure'],
  },
  {
    id: 'lawyer',
    question: 'How do I find a real immigration lawyer I can trust?',
    answer:
      'Use a nonprofit legal directory (for example immigrationadvocates.org/legaldirectory). Verify attorneys with the state bar and confirm that any non-attorney “representative” is accredited by the Department of Justice. Be cautious of “notarios” — in the U.S., a notary public is not a lawyer.',
    keywords: ['lawyer', 'attorney', 'help', 'find', 'trust', 'notario', 'representative', 'cost', 'free'],
  },
  {
    id: 'prepare',
    question: 'How can my family prepare a safety plan?',
    answer:
      'Common steps people take: memorize an emergency contact and a lawyer’s number; designate someone to care for children; keep important documents in a safe, known place; and know your rights scripts. Legal-aid organizations publish family-preparedness checklists.',
    keywords: ['family', 'prepare', 'plan', 'children', 'kids', 'emergency', 'documents', 'custody'],
  },
];

/** Match free text to the best topic by keyword overlap. Pure, on-device. */
export function matchLegalTopic(input: string): LegalTopic | null {
  const text = input.toLowerCase();
  let best: { topic: LegalTopic; score: number } | null = null;
  for (const topic of LEGAL_TOPICS) {
    const score = topic.keywords.reduce((n, kw) => (text.includes(kw) ? n + 1 : n), 0);
    if (score > 0 && (!best || score > best.score)) best = { topic, score };
  }
  return best?.topic ?? null;
}

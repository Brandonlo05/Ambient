/**
 * Know-Your-Rights scripts.
 *
 * Adapted from public materials by the ACLU ("Know Your Rights: Immigrants'
 * Rights"), the Immigrant Legal Resource Center (ILRC red cards), and the
 * National Immigration Law Center. Phrasing is kept close to those sources.
 *
 * IMPORTANT: This is general information, NOT legal advice, and NOT a guarantee
 * of any outcome. Every situation differs; consult a licensed immigration
 * attorney. Nothing here should be read as instructing anyone to break the law.
 *
 * The judicial vs. administrative warrant distinction is the load-bearing fact:
 * an ICE administrative form (e.g., Form I-200 arrest warrant, Form I-205
 * removal warrant) is signed by an immigration officer, NOT a judge, and does
 * not by itself authorize entry into a private home. A judicial search warrant
 * is signed by a judge or magistrate and names the place to be searched.
 */

export interface KyrLine {
  en: string;
  es: string;
}

export interface KyrScript {
  id: string;
  title: KyrLine;
  /** When this script applies. */
  context: KyrLine;
  /** The lines the person can read aloud or show on screen. */
  lines: KyrLine[];
}

export const KYR_DISCLAIMER: KyrLine = {
  en: 'Informational only — not legal advice and not a guarantee of safety. Consult a licensed immigration attorney.',
  es: 'Solo información — no es asesoría legal ni una garantía de seguridad. Consulte a un abogado de inmigración con licencia.',
};

/** The warrant distinction, surfaced prominently in the door-encounter flow. */
export const WARRANT_CHECK: { title: KyrLine; judicial: KyrLine; administrative: KyrLine } = {
  title: {
    en: 'Check the warrant before opening the door',
    es: 'Revise la orden antes de abrir la puerta',
  },
  judicial: {
    en: 'A JUDICIAL warrant is signed by a judge or magistrate and names your address or the person to be arrested. Ask them to slide it under the door so you can read it.',
    es: 'Una orden JUDICIAL está firmada por un juez o magistrado y nombra su dirección o a la persona que se va a arrestar. Pídales que la deslicen por debajo de la puerta para poder leerla.',
  },
  administrative: {
    en: 'An ADMINISTRATIVE form (ICE Form I-200 or I-205) is signed by an immigration officer, NOT a judge. It does NOT authorize entry into your home without your consent.',
    es: 'Un formulario ADMINISTRATIVO (Formulario I-200 o I-205 de ICE) está firmado por un oficial de inmigración, NO por un juez. NO autoriza la entrada a su hogar sin su consentimiento.',
  },
};

export const KYR_SCRIPTS: KyrScript[] = [
  {
    id: 'at-the-door',
    title: { en: 'If officers are at your door', es: 'Si hay agentes en su puerta' },
    context: {
      en: 'You do not have to open the door. Speak through it.',
      es: 'No tiene que abrir la puerta. Hable a través de ella.',
    },
    lines: [
      {
        en: 'I do not consent to your entry. Please slide any warrant under the door.',
        es: 'No consiento su entrada. Por favor deslice cualquier orden por debajo de la puerta.',
      },
      {
        en: 'I do not consent to entry without a judicial warrant signed by a judge.',
        es: 'No consiento la entrada sin una orden judicial firmada por un juez.',
      },
      {
        en: 'I am exercising my right to remain silent. I want to speak to a lawyer.',
        es: 'Estoy ejerciendo mi derecho a guardar silencio. Quiero hablar con un abogado.',
      },
    ],
  },
  {
    id: 'right-to-silence',
    title: { en: 'Your right to remain silent', es: 'Su derecho a guardar silencio' },
    context: {
      en: 'You can use these words with any officer.',
      es: 'Puede usar estas palabras con cualquier agente.',
    },
    lines: [
      {
        en: 'I am exercising my right to remain silent.',
        es: 'Estoy ejerciendo mi derecho a guardar silencio.',
      },
      {
        en: 'I do not want to answer questions. I want to speak to a lawyer.',
        es: 'No quiero responder preguntas. Quiero hablar con un abogado.',
      },
      {
        en: 'I do not consent to a search of my person or belongings.',
        es: 'No consiento que registren mi persona ni mis pertenencias.',
      },
    ],
  },
  {
    id: 'do-not-sign',
    title: { en: 'Do not sign without a lawyer', es: 'No firme sin un abogado' },
    context: {
      en: 'Signing papers can give up your rights. Wait for counsel.',
      es: 'Firmar documentos puede renunciar a sus derechos. Espere a un abogado.',
    },
    lines: [
      {
        en: 'I will not sign anything until I speak with my lawyer.',
        es: 'No firmaré nada hasta hablar con mi abogado.',
      },
      {
        en: 'I want to contact my attorney. Here is my right to do so.',
        es: 'Quiero contactar a mi abogado. Tengo derecho a hacerlo.',
      },
    ],
  },
];

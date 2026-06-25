import type { Bilingual } from '../i18n';

/**
 * Pre-canned bilingual hospitality requests. Static reference content (HOLD
 * scope: display only, no TTS). Each card shows the request in both languages;
 * tapping enlarges it so a guest can show it to a server across the language gap.
 * `icon` is an inline emoji glyph for zero-dependency, instantly legible symbols.
 */
export interface ServiceCard {
  id: string;
  icon: string;
  label: Bilingual;
  phrase: Bilingual;
}

export const SERVICE_CARDS: ServiceCard[] = [
  {
    id: 'water',
    icon: '💧',
    label: { en: 'Water', es: 'Agua' },
    phrase: { en: 'Could we have some water, please?', es: '¿Nos puede traer agua, por favor?' },
  },
  {
    id: 'check',
    icon: '🧾',
    label: { en: 'The check', es: 'La cuenta' },
    phrase: { en: 'May we have the check, please?', es: 'La cuenta, por favor.' },
  },
  {
    id: 'allergy',
    icon: '⚠️',
    label: { en: 'Allergy', es: 'Alergia' },
    phrase: {
      en: 'I have a food allergy. Can you help me choose something safe?',
      es: 'Tengo una alergia alimentaria. ¿Me ayuda a elegir algo seguro?',
    },
  },
  {
    id: 'recommend',
    icon: '⭐',
    label: { en: 'Recommendation', es: 'Recomendación' },
    phrase: { en: 'What do you recommend?', es: '¿Qué me recomienda?' },
  },
  {
    id: 'vegetarian',
    icon: '🥗',
    label: { en: 'Vegetarian', es: 'Vegetariano' },
    phrase: { en: 'Which dishes are vegetarian?', es: '¿Qué platos son vegetarianos?' },
  },
  {
    id: 'restroom',
    icon: '🚻',
    label: { en: 'Restroom', es: 'Baño' },
    phrase: { en: 'Where is the restroom?', es: '¿Dónde está el baño?' },
  },
  {
    id: 'card',
    icon: '💳',
    label: { en: 'Pay by card', es: 'Pagar con tarjeta' },
    phrase: { en: 'Can I pay by card?', es: '¿Puedo pagar con tarjeta?' },
  },
  {
    id: 'taxi',
    icon: '🚕',
    label: { en: 'Call a taxi', es: 'Pedir un taxi' },
    phrase: { en: 'Could you call a taxi for me?', es: '¿Me puede pedir un taxi?' },
  },
];

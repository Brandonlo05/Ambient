import type { CashierPrompt, Restaurant } from '../types/ordering';

/**
 * Curated SAMPLE locations for the Ambient Table foundation. These are test
 * fixtures, not live map/menu data — the UI displays an explicit disclaimer.
 * Spanish-first descriptions per the current EN↔ES pilot.
 */
export const RESTAURANTS: Restaurant[] = [
  {
    id: 'taqueria-sol',
    name: 'Taquería del Sol',
    cuisine: 'Tacos & Antojitos',
    distanceLabel: '0.3 mi',
    mapX: 30,
    mapY: 28,
    menu: [
      { id: 'ts-1', name: 'Street Tacos (3)', descriptionEs: 'Tres tacos de asada, pastor o pollo con cebolla y cilantro.', category: 'mains' },
      { id: 'ts-2', name: 'Quesabirria Plate', descriptionEs: 'Quesabirrias doradas con consomé para remojar.', category: 'mains' },
      { id: 'ts-3', name: 'Chips & Guacamole', descriptionEs: 'Totopos calientes con guacamole recién hecho.', category: 'appetizers' },
      { id: 'ts-4', name: 'Elote', descriptionEs: 'Elote con mayonesa, queso cotija y chile en polvo.', category: 'appetizers' },
      { id: 'ts-5', name: 'Horchata', descriptionEs: 'Agua fresca de arroz con canela.', category: 'drinks' },
      { id: 'ts-6', name: 'Jamaica', descriptionEs: 'Agua fresca de flor de jamaica.', category: 'drinks' },
      { id: 'ts-7', name: 'Flan', descriptionEs: 'Flan casero con caramelo.', category: 'desserts' },
      { id: 'ts-8', name: 'Churros', descriptionEs: 'Churros con azúcar y canela, salsa de chocolate.', category: 'desserts' },
    ],
  },
  {
    id: 'mariscos-bahia',
    name: 'Mariscos La Bahía',
    cuisine: 'Seafood & Ceviche',
    distanceLabel: '0.6 mi',
    mapX: 62,
    mapY: 22,
    menu: [
      { id: 'mb-1', name: 'Ceviche Tostada', descriptionEs: 'Tostada de ceviche de camarón con aguacate y limón.', category: 'appetizers' },
      { id: 'mb-2', name: 'Aguachile Verde', descriptionEs: 'Camarón crudo en salsa verde picante con pepino.', category: 'appetizers' },
      { id: 'mb-3', name: 'Fish Tacos (2)', descriptionEs: 'Dos tacos de pescado empanizado con repollo y crema.', category: 'mains' },
      { id: 'mb-4', name: 'Caldo de Camarón', descriptionEs: 'Caldo caliente de camarón con verduras.', category: 'mains' },
      { id: 'mb-5', name: 'Michelada (N/A)', descriptionEs: 'Preparado sin alcohol: clamato, limón y chile.', category: 'drinks' },
      { id: 'mb-6', name: 'Limonada', descriptionEs: 'Limonada natural con hierbabuena.', category: 'drinks' },
      { id: 'mb-7', name: 'Nieve de Coco', descriptionEs: 'Helado artesanal de coco.', category: 'desserts' },
    ],
  },
  {
    id: 'pupuseria-rosa',
    name: 'Pupusería Doña Rosa',
    cuisine: 'Salvadoran Comfort',
    distanceLabel: '0.9 mi',
    mapX: 44,
    mapY: 58,
    menu: [
      { id: 'pr-1', name: 'Pupusa Revuelta', descriptionEs: 'Pupusa de chicharrón, queso y frijol con curtido.', category: 'mains' },
      { id: 'pr-2', name: 'Pupusa de Queso con Loroco', descriptionEs: 'Queso derretido con flor de loroco.', category: 'mains' },
      { id: 'pr-3', name: 'Yuca Frita', descriptionEs: 'Yuca frita con curtido y salsa de tomate.', category: 'appetizers' },
      { id: 'pr-4', name: 'Plátanos Fritos', descriptionEs: 'Plátanos maduros con crema y frijoles.', category: 'appetizers' },
      { id: 'pr-5', name: 'Ensalada (Drink)', descriptionEs: 'Bebida de frutas picadas salvadoreña.', category: 'drinks' },
      { id: 'pr-6', name: 'Café de Olla', descriptionEs: 'Café con canela y piloncillo.', category: 'drinks' },
      { id: 'pr-7', name: 'Quesadilla Salvadoreña', descriptionEs: 'Pan dulce de queso, no es la quesadilla mexicana.', category: 'desserts' },
    ],
  },
  {
    id: 'burgers-junction',
    name: 'Junction Burgers',
    cuisine: 'Burgers & Shakes',
    distanceLabel: '1.2 mi',
    mapX: 74,
    mapY: 66,
    menu: [
      { id: 'jb-1', name: 'Classic Cheeseburger', descriptionEs: 'Hamburguesa con queso americano, lechuga y tomate.', category: 'mains' },
      { id: 'jb-2', name: 'Double Bacon Burger', descriptionEs: 'Doble carne con tocino y salsa de la casa.', category: 'mains' },
      { id: 'jb-3', name: 'Crispy Fries', descriptionEs: 'Papas fritas crujientes con sal de mar.', category: 'appetizers' },
      { id: 'jb-4', name: 'Onion Rings', descriptionEs: 'Aros de cebolla empanizados.', category: 'appetizers' },
      { id: 'jb-5', name: 'Vanilla Shake', descriptionEs: 'Malteada de vainilla con crema batida.', category: 'drinks' },
      { id: 'jb-6', name: 'Fountain Soda', descriptionEs: 'Refresco de máquina: Coca, Sprite o naranja.', category: 'drinks' },
      { id: 'jb-7', name: 'Apple Pie', descriptionEs: 'Pay de manzana tibio.', category: 'desserts' },
    ],
  },
];

/** Common cashier follow-ups at a drive-thru, grouped for the Predictor Grid. */
export const CASHIER_PROMPTS: CashierPrompt[] = [
  { id: 'sz-s', category: 'size', labelEn: 'Small, please', labelEs: 'Chico, por favor' },
  { id: 'sz-m', category: 'size', labelEn: 'Medium, please', labelEs: 'Mediano, por favor' },
  { id: 'sz-l', category: 'size', labelEn: 'Large, please', labelEs: 'Grande, por favor' },
  { id: 'sc-bbq', category: 'sauce', labelEn: 'BBQ sauce', labelEs: 'Salsa BBQ' },
  { id: 'sc-ranch', category: 'sauce', labelEn: 'Ranch', labelEs: 'Aderezo ranch' },
  { id: 'sc-ketchup', category: 'sauce', labelEn: 'Ketchup', labelEs: 'Cátsup' },
  { id: 'sc-hot', category: 'sauce', labelEn: 'Hot sauce', labelEs: 'Salsa picante' },
  { id: 'dr-coke', category: 'drink', labelEn: 'Coke', labelEs: 'Coca-Cola' },
  { id: 'dr-sprite', category: 'drink', labelEn: 'Sprite', labelEs: 'Sprite' },
  { id: 'dr-water', category: 'drink', labelEn: 'Water', labelEs: 'Agua' },
  { id: 'cf-yes', category: 'confirm', labelEn: 'Yes', labelEs: 'Sí' },
  { id: 'cf-no', category: 'confirm', labelEn: 'No', labelEs: 'No' },
  { id: 'cf-done', category: 'confirm', labelEn: "That's all, thank you!", labelEs: 'Es todo, ¡gracias!' },
  { id: 'cf-total', category: 'confirm', labelEn: 'How much is the total?', labelEs: '¿Cuánto es el total?' },
];

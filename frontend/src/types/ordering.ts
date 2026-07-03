/** Types for the ordering foundations: Ambient Table + Drive-Thru Quick-Pass. */

export type MenuCategory = 'appetizers' | 'mains' | 'drinks' | 'desserts';

export interface MenuItem {
  id: string;
  /** English item name (large, primary line). */
  name: string;
  /** Spanish description — Spanish-first pilot, for easy ordering. */
  descriptionEs: string;
  category: MenuCategory;
}

export interface Restaurant {
  id: string;
  name: string;
  /** Short cuisine label, e.g. "Tacos & Mariscos". */
  cuisine: string;
  /** Curated sample label (e.g. "0.4 mi") — NOT live GPS. */
  distanceLabel: string;
  /** Stylized-map pin position as 0–100 percentages of the canvas. */
  mapX: number;
  mapY: number;
  menu: MenuItem[];
}

export interface CashierPrompt {
  id: string;
  category: 'size' | 'sauce' | 'drink' | 'confirm';
  /** Shown huge on the Order Board when tapped. */
  labelEn: string;
  /** Subtitle so the speaker knows what they're showing. */
  labelEs: string;
}

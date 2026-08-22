export interface PartyItem {
  id: string;
  name: string;
  category: 'Food & Refreshments' | 'Drinks & Beverages' | 'Tableware & Decor' | 'Essentials & Ice' | 'Entertainment & Favors';
  brand: string;
  unitPrice: number;
  quantity: number;
  unit: string;
  estimatedTotal: number;
  description: string;
  tags: string[];
  isEssential: boolean;
  dietaryFlags?: string[];
  sku?: string;
  inCart?: boolean;
}

export interface BudgetBreakdown {
  foodDrink: number;
  decorTableware: number;
  essentials: number;
  total: number;
  targetBudget: number;
}

export interface PrepTask {
  timeWindow: string;
  task: string;
  category: string;
  completed?: boolean;
}

export interface PerGuestEstimates {
  drinksPerPerson: number;
  foodServingsPerPerson: number;
  costPerGuest: number;
}

export interface PartyPlan {
  partyType: string;
  theme: string;
  budget: number;
  guestCount: number;
  eventDate?: string;
  durationHours: number;
  ageGroup: string;
  vibe: string;
  dietary: string;
  locationType: string;
  specialRequests: string;
  summary: string;
  themeDescription: string;
  items: PartyItem[];
  budgetBreakdown: BudgetBreakdown;
  prepTimeline: PrepTask[];
  proTips: string[];
  perGuestEstimates: PerGuestEstimates;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
  actionTaken?: string;
  advice?: string;
  appliedChanges?: string[];
}

export interface PartyPreset {
  id: string;
  name: string;
  partyType: string;
  theme: string;
  budget: number;
  guestCount: number;
  eventDate?: string;
  durationHours: number;
  vibe: string;
  dietary: string;
  description: string;
  icon: string;
  badge: string;
}

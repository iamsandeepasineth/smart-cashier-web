// All prices live here (LKR per month). Change numbers here only.
export interface PricingConfig {
  base: number;
  counters: { included: number; perExtra: number; min: number; max: number };
  users: { included: number; perExtra: number; min: number; max: number };
  branches: { min: number; max: number };
  shopTypes: { id: string; label: string; factor: number }[];
  volumeTiers: { id: string; label: string; fee: number }[];
  addons: { id: string; label: string; description: string; price: number; comingSoon?: boolean }[];
  annual: { monthsCharged: number; monthsGiven: number };
  plans: { name: string; maxMonthly: number | null }[];
}

export const PRICING: PricingConfig = {
  base: 2000,
  counters: { included: 1, perExtra: 750, min: 1, max: 50 },
  users: { included: 3, perExtra: 300, min: 1, max: 200 },
  branches: { min: 1, max: 20 },
  // Scale of the shop
  shopTypes: [
    { id: "small", label: "Small", factor: 0.8 },
    { id: "medium", label: "Medium", factor: 1.0 },
    { id: "large", label: "Large", factor: 1.3 },
  ],
  volumeTiers: [
    // Rs. 1,000 for the first tier, then Rs. 500 more for each tier above it.
    { id: "upto-1000", label: "Up to 1,000 bills", fee: 1000 },
    { id: "1001-5000", label: "1,001–5,000 bills", fee: 1500 },
    { id: "5001-20000", label: "5,001–20,000 bills", fee: 2000 },
    { id: "20000-plus", label: "20,000+ bills", fee: 2500 },
  ],
  addons: [
    {
      id: "advanced-inventory",
      label: "Advanced inventory",
      description: "Manage and view your stock online",
      price: 4000,
      comingSoon: true,
    },
  ],
  annual: { monthsCharged: 10, monthsGiven: 12 },
  plans: [
    { name: "Starter", maxMonthly: 3000 },
    { name: "Business", maxMonthly: 7000 },
    { name: "Pro", maxMonthly: null },
  ],
};

export const PRICING_DEFAULTS = {
  shopType: "medium",
  counters: 1,
  users: 2,
  branches: 1,
  volumeTier: "upto-1000",
  addons: [] as string[],
  billing: "monthly" as "monthly" | "annual",
};

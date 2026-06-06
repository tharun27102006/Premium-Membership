export type PlanKey = "free" | "bronze" | "silver" | "gold";
export type PlanId = PlanKey;

export type PlanDefinition = {
  key: PlanKey;
  name: string;
  price: number;
  watchLimitMinutes: number | null;
  features: string[];
  highlight?: boolean;
  badge?: string;
};

export const plans: PlanDefinition[] = [
  {
    key: "free",
    name: "Free",
    price: 0,
    watchLimitMinutes: 5,
    features: ["5 minute video sessions", "Basic streaming quality", "Limited support"]
  },
  {
    key: "bronze",
    name: "Bronze",
    price: 10,
    watchLimitMinutes: 7,
    features: ["7 minute video sessions", "Priority stream buffering", "Upgrade-ready support"]
  },
  {
    key: "silver",
    name: "Silver",
    price: 50,
    watchLimitMinutes: 10,
    features: ["10 minute video sessions", "Adaptive playback", "Community features"],
    highlight: true,
    badge: "Most Popular"
  },
  {
    key: "gold",
    name: "Gold",
    price: 100,
    watchLimitMinutes: null,
    features: ["Unlimited viewing time", "Premium playback", "Early access drops"],
    badge: "Unlimited"
  }
];

export function getPlan(planKey: PlanKey) {
  return plans.find((plan) => plan.key === planKey) ?? plans[0];
}

export const getPlanById = getPlan;

export function formatMinutes(limit: number | null) {
  return limit === null ? "Unlimited" : `${limit} min`;
}

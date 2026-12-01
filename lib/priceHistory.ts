// Base rents we recorded on different days, per floor plan.

import { getSupabase } from "./supabase";

export type PriceRow = { plan_name: string; rent_usd: number; recorded_on: string };
export type PlanHistory = {
  plan: string;
  points: { day: string; rent: number }[];
  /** Latest minus earliest. */
  change: number;
};

/** Only plans with two or more different days: one day is not a history. */
export function planHistories(rows: PriceRow[]): PlanHistory[] {
  const byPlan = new Map<string, { day: string; rent: number }[]>();
  for (const r of rows) {
    const list = byPlan.get(r.plan_name) ?? [];
    list.push({ day: r.recorded_on, rent: r.rent_usd });
    byPlan.set(r.plan_name, list);
  }
  return [...byPlan]
    .map(([plan, points]) => {
      const sorted = [...points].sort((a, b) => a.day.localeCompare(b.day));
      return {
        plan,
        points: sorted,
        change: sorted[sorted.length - 1].rent - sorted[0].rent,
      };
    })
    .filter((h) => h.points.length > 1)
    .sort((a, b) => a.plan.localeCompare(b.plan));
}

export async function fetchPriceRows(buildingId: string): Promise<PriceRow[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("price_history")
    .select("plan_name, rent_usd, recorded_on")
    .eq("building_id", buildingId);
  return error ? [] : ((data ?? []) as PriceRow[]);
}

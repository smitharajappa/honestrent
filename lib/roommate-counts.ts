import { getSupabase } from "./supabase";

export type CityCount = { city: string; people: number };

/**
 * Real renters with a visible roommate profile, by city. The database leaves out sample profiles
 * and any city with fewer than 3 people, so nobody can be singled out. Null when we can't tell.
 */
export async function fetchCityCounts(): Promise<CityCount[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("roommate_city_counts");
  if (error || !Array.isArray(data)) return null;
  return (data as CityCount[]).filter((c) => c.people >= 3);
}

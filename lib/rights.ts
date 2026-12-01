// "Your rights here": rules from the jurisdictions table. A new city is a new row, not new code.

import { getSupabase } from "./supabase";

export type Rule = {
  id: string;
  state: string;
  city: string | null;
  title: string;
  body: string;
  effective_date: string | null;
  source_name: string;
  source_url: string;
  last_checked: string;
  sort: number;
};

/** Rules for a city: its own, the state's, and the country's. Never another city's. */
export function rulesFor(rules: Rule[], city: string, state = "TX"): Rule[] {
  return rules
    .filter(
      (r) =>
        (r.state === state || r.state === "US") &&
        (r.city === null || r.city.toLowerCase() === city.toLowerCase()),
    )
    .sort((a, b) => a.sort - b.sort);
}

/** Empty when the table isn't there yet: the box simply doesn't show. */
export async function fetchRules(city: string): Promise<Rule[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from("jurisdictions").select("*");
  return error ? [] : rulesFor((data ?? []) as Rule[], city);
}

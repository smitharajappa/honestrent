// Who is asking, checked on our server. The browser sends its sign-in token; we check it
// with Supabase and read only that person's own passes (row-level security).

import { createClient } from "@supabase/supabase-js";
import {
  currentPass,
  rightsOf,
  type CurrentPass,
  type PassRow,
  type Rights,
} from "./plus";

export type Viewer = {
  id: string;
  email: string | null;
  /** What their passes allow right now. The demo doesn't open anything: the demo checkout does. */
  rights: Rights;
  /** All their passes, to work out when the next one would start. */
  passes: PassRow[];
  /** The pass running now, for showing in the profile. */
  pass: CurrentPass | null;
};

/** A Supabase client that acts as this signed-in renter: row-level security applies to them. */
export function userClient(token: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

export async function viewerFromToken(token: unknown): Promise<Viewer | null> {
  if (typeof token !== "string" || token.length < 20 || token.length > 4000) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  const supabase = createClient(url, key, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: auth, error } = await supabase.auth.getUser(token);
  if (error || !auth.user) return null;

  const { data } = await supabase.from("plus_passes").select("pass, starts_at, ends_at");
  const passes = (data ?? []) as PassRow[];
  return {
    id: auth.user.id,
    email: auth.user.email ?? null,
    rights: rightsOf(passes),
    passes,
    pass: currentPass(passes),
  };
}

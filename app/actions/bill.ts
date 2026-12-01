"use server";

import { userClient, viewerFromToken } from "@/lib/auth-server";
import { validateBillReport, type BillErrors } from "@/lib/billReport";
import { todayInTexas } from "@/lib/validation";

export type BillState =
  { status: "idle" } | { status: "done" } | { status: "invalid"; errors: BillErrors };

const TRY_AGAIN = "We couldn't save that just now. Please try again in a few minutes.";

/** Saves a bill as "pending" until the team reviews it. One per person, building and month. */
export async function submitBill(
  _prev: BillState,
  formData: FormData,
): Promise<BillState> {
  const raw = Object.fromEntries(formData);
  const result = validateBillReport(raw, todayInTexas());
  if (!result.ok && result.spam) return { status: "done" }; // tell bots nothing
  if (!result.ok) return { status: "invalid", errors: result.errors };

  const token = typeof raw.token === "string" ? raw.token : null;
  const viewer = await viewerFromToken(token);
  const sb = viewer && token ? userClient(token) : null;
  if (!viewer || !sb)
    return { status: "invalid", errors: { form: "Sign in again to share a bill." } };

  const { buildingId, billMonth, bedrooms, amounts, lease, photo } = result.value;
  const { error } = await sb.rpc("submit_bill", {
    p_building: buildingId,
    p_month: billMonth,
    p_bedrooms: bedrooms,
    p_water: amounts.water,
    p_sewer: amounts.sewer,
    p_trash: amounts.trash,
    p_drainage: amounts.drainage,
    p_admin: amounts.admin,
    p_other: amounts.other,
    p_lease_avg: lease?.avg ?? null,
    p_lease_high: lease?.high ?? null,
    p_lease_low: lease?.low ?? null,
    p_source: photo ? "photo" : "typed",
    p_building_seen: photo?.buildingSeen ?? null,
    p_month_seen: photo?.monthSeen ?? null,
    p_lines_add_up: photo?.linesAddUp ?? null,
  });
  if (error) {
    if (error.message.includes("Already shared"))
      return {
        status: "invalid",
        errors: { month: "You already shared this building's bill for this month." },
      };
    if (error.message.includes("Too many"))
      return {
        status: "invalid",
        errors: { form: "You've shared the most bills we take from one person." },
      };
    console.error("Failed to save bill report:", error.code, error.message);
    return {
      status: "invalid",
      errors:
        error.code === "23503"
          ? { building: "Choose the building." }
          : { form: TRY_AGAIN },
    };
  }
  return { status: "done" };
}

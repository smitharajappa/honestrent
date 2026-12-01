"use server";

import { fetchBuilding } from "@/lib/buildings";
import {
  validateBuildingReport,
  type BuildingReport,
  type ReportErrors,
} from "@/lib/buildingReport";
import { getSupabase } from "@/lib/supabase";

export type ReportState =
  | { status: "idle" }
  | { status: "done"; building: string; report: Omit<BuildingReport, "email"> | null }
  | { status: "invalid"; errors: ReportErrors };

const TRY_AGAIN = "We couldn't save that just now. Please try again in a few minutes.";

/** Saves what a leasing office tells us as "pending". Nothing shows until the team checks it. */
export async function submitBuildingReport(
  _prev: ReportState,
  formData: FormData,
): Promise<ReportState> {
  const result = validateBuildingReport(Object.fromEntries(formData));
  if (!result.ok && result.spam) return { status: "done", building: "", report: null };
  if (!result.ok) return { status: "invalid", errors: result.errors };

  const { email, ...report } = result.value;
  const found = await fetchBuilding(report.buildingId);
  if (!found.ok) return { status: "invalid", errors: { form: TRY_AGAIN } };
  if (!found.building)
    return { status: "invalid", errors: { building: "Choose your building." } };

  const supabase = getSupabase();
  if (!supabase) return { status: "invalid", errors: { form: TRY_AGAIN } };
  const { error } = await supabase.from("building_reports").insert({
    building_id: report.buildingId,
    contact_email: email,
    fees: report.fees,
    application_fee_usd: report.applicationFee,
    admin_fee_usd: report.adminFee,
    deposit_usd: report.deposit,
    income_multiple: report.incomeMultiple,
    accepts_no_ssn: report.rules.noSsn,
    accepts_itin: report.rules.itin,
    accepts_guarantor: report.rules.guarantor,
    accepts_international_credit: report.rules.intlCredit,
    water_avg_usd: report.water.avg,
    water_high_usd: report.water.high,
    water_low_usd: report.water.low,
    documents: report.documents,
    confirmed: true,
  });
  if (error) {
    // Log the reason for the team, never the email.
    console.error("Failed to save building report:", error.code, error.message);
    return { status: "invalid", errors: { form: TRY_AGAIN } };
  }
  return { status: "done", building: found.building.name, report };
}

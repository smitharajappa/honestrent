"use server";

import { headers } from "next/headers";
import { aiAvailable, askJson } from "@/lib/ai-server";
import { userClient, viewerFromToken } from "@/lib/auth-server";
import { allow } from "@/lib/rate-limit";
import {
  checkDescription,
  cleanQuestions,
  cleanSuggestion,
  habitsText,
  plainQuestions,
  QUESTIONS_INSTRUCTION,
  QUESTIONS_SCHEMA,
  SUGGEST_INSTRUCTION,
  SUGGEST_SCHEMA,
  type Suggestion,
} from "@/lib/roommate-ai";
import type { DirectoryProfile } from "@/lib/roommates";

async function ready(): Promise<boolean> {
  return aiAvailable((await headers()).get("x-vercel-ip-country"));
}

/** Should the "fill in from a description" box be shown? */
export async function aiHelperReady(): Promise<boolean> {
  return ready();
}

export type SuggestResult =
  { ok: true; suggestion: Suggestion } | { ok: false; error: string };

/** Turns a few made-up words into form answers. Nothing is saved, and the renter checks them. */
export async function suggestProfile(
  token: string | null,
  text: unknown,
  confirmed: unknown,
): Promise<SuggestResult> {
  const viewer = await viewerFromToken(token);
  if (!viewer) return { ok: false, error: "Sign in first." };
  if (!(await ready())) return { ok: false, error: "The helper is off right now." };
  if (confirmed !== true)
    return { ok: false, error: "Tick the box to say the text is made up." };
  const words = String(text ?? "").trim();
  const check = checkDescription(words);
  if (!check.ok) return { ok: false, error: check.reason };
  if (!allow(`ai:${viewer.id}`, 10, 60 * 60_000))
    return { ok: false, error: "That's a lot of tries. Please wait an hour." };

  const suggestion = cleanSuggestion(
    await askJson(SUGGEST_INSTRUCTION, words, SUGGEST_SCHEMA),
  );
  return suggestion
    ? { ok: true, suggestion }
    : { ok: false, error: "We couldn't fill anything in. Please use the form below." };
}

const HABITS = "id, demo, sleep, cleanliness, guests, smoking, pets, study";
type HabitRow = Pick<
  DirectoryProfile,
  "id" | "demo" | "sleep" | "cleanliness" | "guests" | "smoking" | "pets" | "study"
>;

export type Questions = {
  questions: string[];
  ai: boolean;
  /** Could AI be asked, if the renter agrees? Only for sample profiles in the demo. */
  canAskAi: boolean;
};

/**
 * Three things two matches could ask each other. Our own list, unless the renter has read what
 * would be sent and agreed. Then both people's six habits go to Gemini, and only when the other
 * person is a sample profile.
 */
export async function suggestQuestions(
  token: string | null,
  otherId: unknown,
  agreed: unknown = false,
): Promise<Questions> {
  const none = { questions: [], ai: false, canAskAi: false };
  const viewer = await viewerFromToken(token);
  const sb = viewer && token ? userClient(token) : null;
  if (!viewer || !sb || typeof otherId !== "string" || !viewer.rights.roommates)
    return none;
  const [{ data: mine }, { data: theirs }] = await Promise.all([
    sb
      .from("roommate_profiles")
      .select("sleep, cleanliness, guests, smoking, pets, study")
      .eq("user_id", viewer.id)
      .maybeSingle(),
    sb.from("roommate_directory").select(HABITS).eq("id", otherId).maybeSingle(),
  ]);
  if (!mine || !theirs) return none;
  const me = mine as unknown as HabitRow;
  const other = theirs as unknown as HabitRow;
  const canAskAi = other.demo && (await ready());
  if (canAskAi && agreed === true && allow(`ai:${viewer.id}`, 10, 60 * 60_000)) {
    const questions = cleanQuestions(
      await askJson(QUESTIONS_INSTRUCTION, habitsText(me, other), QUESTIONS_SCHEMA),
    );
    if (questions.length > 0) return { questions, ai: true, canAskAi };
  }
  return { questions: plainQuestions(me, other), ai: false, canAskAi };
}

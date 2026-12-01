// The roommate helper's one AI service: Google Gemini, called only from our server.
//
// Rules we keep (see docs/roommates.md):
// - It never decides who matches whom. The score stays in lib/roommates.ts.
// - On Google's free tier people may read what is sent and Google may use it to improve its
//   products, and its terms say not to send personal information. So it runs only in demo mode with
//   made-up text, unless GEMINI_TIER=paid. It is also off for visitors in the EEA, UK and
//   Switzerland unless paid, because the free terms don't allow that.
// - Without a key the helper is simply hidden.

import { IS_DEMO } from "./site";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const PAID = process.env.GEMINI_TIER === "paid";

// EU members, plus Iceland, Liechtenstein, Norway, the UK and Switzerland.
const NOT_ON_FREE = new Set(
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(
    " ",
  ),
);

/** Can we use AI for this visitor? `country` is the two-letter code from our host, if known. */
export function aiAvailable(country: string | null): boolean {
  if (!process.env.GEMINI_API_KEY) return false;
  if (PAID) return true;
  return IS_DEMO && !NOT_ON_FREE.has((country ?? "").toUpperCase());
}

/** The text in a Gemini answer, or null if it stopped early or said nothing. */
export function answerText(body: unknown): string | null {
  const b = body as {
    status?: string;
    steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
  } | null;
  if (b?.status !== "completed" || !Array.isArray(b.steps)) return null;
  const text = b.steps
    .filter((s) => s.type === "model_output")
    .flatMap((s) => s.content ?? [])
    .filter((c) => c.type === "text")
    .map((c) => c.text ?? "")
    .join("");
  return text.trim() === "" ? null : text;
}

/** Asks for JSON in a fixed shape. Null on any problem: callers always have a plan without AI. */
export async function askJson(
  instruction: string,
  input: string,
  schema: object,
): Promise<unknown | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        model: MODEL,
        system_instruction: instruction,
        input,
        // Don't keep the conversation on Google's side for later retrieval.
        store: false,
        generation_config: { max_output_tokens: 800, thinking_level: "minimal" },
        response_format: { type: "text", mime_type: "application/json", schema },
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) {
      // The status only: never log what someone wrote.
      console.error("Gemini answered", res.status);
      return null;
    }
    const text = answerText(await res.json());
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error("Gemini failed:", error instanceof Error ? error.name : "unknown");
    return null;
  }
}

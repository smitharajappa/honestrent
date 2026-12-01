"use client";

import { useState } from "react";
import { suggestQuestions, type Questions } from "@/app/actions/roommate-ai";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

/**
 * Three questions two matches could ask each other: our own first. AI is a second step, after
 * saying what would be sent and who may read it.
 */
export function AskEachOther({
  token,
  otherId,
}: {
  token: string | null;
  otherId: string;
}) {
  const [result, setResult] = useState<Questions | null>(null);
  const [busy, setBusy] = useState(false);
  const [agreed, setAgreed] = useState(false);

  async function go(withAi: boolean) {
    setBusy(true);
    const r = await suggestQuestions(token, otherId, withAi).catch(() => null);
    setBusy(false);
    // If asking AI fails, keep the questions already shown.
    if (r) setResult(r);
    else if (!result) setResult({ questions: [], ai: false, canAskAi: false });
  }

  if (!result)
    return (
      <Button
        type="button"
        variant="ghost"
        className="-ml-4"
        disabled={busy}
        onClick={() => go(false)}
      >
        {busy ? "One moment…" : "What should we ask each other?"}
      </Button>
    );
  return (
    <div className="rounded-md bg-surface-muted p-3 text-sm">
      <div role="status">
        {result.questions.length === 0 ? (
          <p>No suggestions right now.</p>
        ) : (
          <>
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              Ask each other {result.ai && <Badge>Written by AI from habits only</Badge>}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {result.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      {result.canAskAi && !result.ai && (
        <details className="mt-3 border-t border-border pt-2">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-brand-text">
            Let AI write them instead (demo)
          </summary>
          <p className="text-text-muted">
            This sends your six living habits and theirs, with no names, to Google&apos;s
            Gemini. Google may use them, and its people may read them.
          </p>
          <label className="mt-2 flex min-h-11 items-start gap-2">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 size-4"
            />
            <span>I&apos;m 18 or older, and my profile is made up.</span>
          </label>
          <Button
            type="button"
            variant="secondary"
            disabled={!agreed || busy}
            onClick={() => go(true)}
          >
            {busy ? "Asking…" : "Ask AI"}
          </Button>
        </details>
      )}
    </div>
  );
}

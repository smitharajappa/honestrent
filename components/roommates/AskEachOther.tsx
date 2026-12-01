"use client";

import { useState } from "react";
import { suggestQuestions } from "@/app/actions/roommate-ai";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

/** Three questions two matches could ask each other. Asked for on a tap, never by itself. */
export function AskEachOther({
  token,
  otherId,
}: {
  token: string | null;
  otherId: string;
}) {
  const [result, setResult] = useState<{ questions: string[]; ai: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    setResult(
      await suggestQuestions(token, otherId).catch(() => ({ questions: [], ai: false })),
    );
    setBusy(false);
  }

  if (!result)
    return (
      <Button
        type="button"
        variant="ghost"
        className="-ml-4"
        disabled={busy}
        onClick={go}
      >
        {busy ? "Thinking…" : "What should we ask each other?"}
      </Button>
    );
  return (
    <div role="status" className="rounded-md bg-surface-muted p-3 text-sm">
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
  );
}

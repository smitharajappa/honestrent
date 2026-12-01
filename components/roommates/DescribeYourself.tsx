"use client";

import { useEffect, useState } from "react";
import { aiHelperReady, suggestProfile } from "@/app/actions/roommate-ai";
import { DESCRIBE_MAX, type Suggestion } from "@/lib/roommate-ai";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

/** "Say it in your own words": fills in the form below for the renter to check. Hidden without a key. */
export function DescribeYourself({
  token,
  onSuggest,
}: {
  token: string | null;
  onSuggest: (s: Suggestion) => void;
}) {
  const [show, setShow] = useState(false);
  const [text, setText] = useState("");
  const [madeUp, setMadeUp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    aiHelperReady()
      .then((ready) => !cancelled && setShow(ready))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!show) return null;

  async function go() {
    setBusy(true);
    setNote(null);
    const r = await suggestProfile(token, text, madeUp).catch(() => null);
    setBusy(false);
    if (!r) return setNote({ ok: false, text: "That didn't work. Please use the form." });
    if (!r.ok) return setNote({ ok: false, text: r.error });
    onSuggest(r.suggestion);
    setNote({ ok: true, text: "Filled in below. Check every answer before you save." });
  }

  return (
    <Card className="space-y-3 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-bold">Say it in your own words (optional)</h2>
        <Badge>AI · demo</Badge>
      </div>
      <label className="block text-sm font-medium">
        How do you like to live?
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={DESCRIBE_MAX}
          rows={3}
          placeholder="I sleep early, keep things tidy, cook most nights and can pay about $900."
          className="mt-1 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-base"
        />
      </label>
      <p className="text-sm text-text-muted">
        This text goes to Google&apos;s Gemini to fill in the form, and Google&apos;s
        people may read it. We don&apos;t save it. It never decides your matches.
      </p>
      <label className="flex min-h-11 items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={madeUp}
          onChange={(e) => setMadeUp(e.target.checked)}
          className="mt-1 size-4"
        />
        <span>
          I&apos;m 18 or older, and this is made-up text with nothing personal in it.
        </span>
      </label>
      <Button type="button" variant="secondary" disabled={busy || !madeUp} onClick={go}>
        {busy ? "Filling in…" : "Fill in the form"}
      </Button>
      <p
        role="status"
        className={`text-sm ${note && !note.ok ? "text-danger-text" : ""}`}
      >
        {note?.text}
      </p>
    </Card>
  );
}

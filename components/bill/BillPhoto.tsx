"use client";

import { useEffect, useId, useRef, useState } from "react";
import { foundAny, readBill, readChecks, type BillRead } from "@/lib/billRead";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { AlertIcon, CheckIcon, LockIcon } from "../ui/icons";

const MAX_BYTES = 15 * 1024 * 1024;

/** A copy of the photo at a size that reads well, so a 12-megapixel photo isn't slow. */
async function toCanvas(file: File): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** Reads the words on this device. Every file it needs comes from our own site. */
async function readWords(
  canvas: HTMLCanvasElement,
  onProgress: (percent: number) => void,
): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    workerPath: "/tesseract/worker.min.js",
    corePath: "/tesseract",
    langPath: "/tesseract",
    workerBlobURL: false,
    logger: (m) => {
      if (m.status === "recognizing text") onProgress(Math.round(m.progress * 100));
    },
  });
  try {
    const { data } = await worker.recognize(canvas);
    return data.text;
  } finally {
    await worker.terminate();
  }
}

type State =
  | { step: "idle" }
  | { step: "reading"; percent: number }
  | { step: "done" }
  | { step: "failed"; message: string };

/**
 * "Read my bill": the photo is opened and read inside the browser, then forgotten. The words are
 * handed to the page, which keeps them in memory only while it is open. Works before sign-in and
 * before a building is chosen.
 */
export function BillPhoto({
  read,
  month,
  hasBuilding,
  onWords,
}: {
  /** What the page made of the words, for the building chosen now. */
  read: BillRead | null;
  month: string;
  hasBuilding: boolean;
  onWords: (words: string) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ step: "idle" });
  // If the page is left while a photo is being read, drop the result.
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
    };
  }, []);

  async function choose(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > MAX_BYTES) {
      setState({
        step: "failed",
        message:
          "Use a JPEG, PNG or WebP photo under 15 MB. For a PDF, take a screenshot.",
      });
      return;
    }
    setState({ step: "reading", percent: 0 });
    try {
      const text = await readWords(await toCanvas(file), (percent) =>
        setState({ step: "reading", percent }),
      );
      if (gone.current) return;
      if (!foundAny(readBill(text, ""))) {
        setState({
          step: "failed",
          message:
            "We couldn't find utility amounts. Try a flat, well-lit photo, or type them in below.",
        });
        return;
      }
      setState({ step: "done" });
      onWords(text);
    } catch {
      setState({
        step: "failed",
        message: "This browser couldn't read the photo. Type the amounts in below.",
      });
    } finally {
      // Forget the photo, and let the same one be chosen again.
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="rounded-md border-2 border-dashed border-border-strong bg-surface-muted p-4 sm:p-5">
      <h2 className="text-lg font-bold">Start with a photo of your bill</h2>
      <p className="mt-0.5 flex items-start gap-2 text-sm text-text-muted">
        <LockIcon className="mt-0.5 size-4 shrink-0" />
        <span>
          The photo is read on this device and never sent to us. Only the amounts below
          are shared, after you check them.
        </span>
      </p>
      <input
        ref={input}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-label="Bill photo"
        onChange={(e) => void choose(e.target.files?.[0])}
      />
      <Button
        type="button"
        variant={read ? "secondary" : "primary"}
        className="mt-3"
        disabled={state.step === "reading"}
        onClick={() => input.current?.click()}
      >
        {state.step === "reading"
          ? `Reading on your device… ${state.percent}%`
          : read
            ? "Read another photo"
            : "Choose or take a photo"}
      </Button>
      <p className="mt-2 text-sm text-text-muted">
        JPEG, PNG or WebP. No photo? Type the amounts below instead.
      </p>
      <div aria-live="polite">
        {state.step === "failed" && (
          <p className="mt-3 flex items-start gap-2 text-sm text-warning-text">
            <AlertIcon className="mt-0.5 size-4 shrink-0" /> {state.message}
          </p>
        )}
        {read && (
          <div className="mt-3">
            <Badge tone="success" icon={<CheckIcon className="size-3.5" />}>
              Read from a photo
            </Badge>
            <p className="mt-2 text-sm">
              Check every amount below and add any we missed: reading can make mistakes.
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              {readChecks(read, month, hasBuilding).map((c) => (
                <li key={c.label} className="flex gap-2">
                  {c.ok ? (
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-success-text" />
                  ) : (
                    <AlertIcon className="mt-0.5 size-4 shrink-0 text-text-muted" />
                  )}
                  <span>
                    {c.label}:{" "}
                    {c.ok ? "yes" : c.ok === false ? "not found" : "can't tell"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { readBill } from "@/lib/billRead";
import { BillPhoto } from "./BillPhoto";

/** For /styleguide only: the real reader, with nowhere to send what it finds. */
export function BillPhotoExample() {
  const [words, setWords] = useState<string | null>(null);
  return (
    <div className="max-w-xl">
      <BillPhoto
        read={words ? readBill(words, "Camden Legacy Park") : null}
        month=""
        hasBuilding
        onWords={setWords}
      />
    </div>
  );
}

"use client";

import { BillPhoto } from "./BillPhoto";

/** For /styleguide only: the real reader, with nowhere to put what it finds. */
export function BillPhotoExample() {
  return (
    <div className="max-w-xl">
      <BillPhoto buildingName="Camden Legacy Park" month="" onRead={() => {}} />
    </div>
  );
}

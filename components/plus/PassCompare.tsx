import { FEATURES } from "@/lib/plus";
import { CheckIcon } from "../ui/icons";

function Yes() {
  return (
    <>
      <CheckIcon className="mx-auto size-5 text-success-text" />
      <span className="sr-only">Included</span>
    </>
  );
}

/** What is free and what a pass adds. All passes are the same, so there are two columns. */
export function PassCompare() {
  return (
    <table className="w-full border-collapse text-left text-sm sm:text-base">
      <caption className="sr-only">What is free and what any pass adds</caption>
      <thead>
        <tr className="border-b-2 border-border-strong">
          <th scope="col" className="py-3 pr-3 font-semibold">
            What you get
          </th>
          <th scope="col" className="w-16 px-1 py-3 text-center font-semibold sm:w-28">
            Free
          </th>
          <th scope="col" className="w-20 px-1 py-3 text-center font-semibold sm:w-28">
            Any pass
          </th>
        </tr>
      </thead>
      <tbody>
        {FEATURES.map((f) => (
          <tr key={f.label} className="border-b border-border">
            <th scope="row" className="py-3 pr-3 font-normal">
              {f.label}
            </th>
            <td className="px-1 text-center">
              {f.free ? (
                <Yes />
              ) : (
                <span className="text-text-muted">
                  <span aria-hidden="true">–</span>
                  <span className="sr-only">Not included</span>
                </span>
              )}
            </td>
            <td className="px-1 text-center">
              <Yes />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

import { FEATURES, PASSES } from "@/lib/plus";
import { CheckIcon } from "../ui/icons";

function Value({ value }: { value: string | boolean }) {
  if (value === true)
    return (
      <>
        <CheckIcon className="mx-auto size-5 text-success-text" />
        <span className="sr-only">Included</span>
      </>
    );
  if (value === false)
    return (
      <span className="text-text-muted">
        <span aria-hidden="true">–</span>
        <span className="sr-only">Not included</span>
      </span>
    );
  return <span className="text-xs font-semibold sm:text-sm">{value}</span>;
}

/** What is free and what each pass adds. */
export function PassCompare() {
  return (
    <table className="w-full table-fixed border-collapse text-left text-sm sm:text-base">
      <caption className="sr-only">What is free and what each pass adds</caption>
      <thead>
        <tr className="border-b-2 border-border-strong text-xs sm:text-base">
          <th scope="col" className="w-[36%] py-3 pr-2 font-semibold">
            What you get
          </th>
          <th scope="col" className="px-0.5 py-3 text-center font-semibold">
            Free
          </th>
          {PASSES.map((p) => (
            <th key={p.id} scope="col" className="px-0.5 py-3 text-center font-semibold">
              {p.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {FEATURES.map((f) => (
          <tr key={f.label} className="border-b border-border">
            <th scope="row" className="py-3 pr-2 font-normal">
              {f.label}
            </th>
            <td className="px-0.5 text-center">
              <Value value={f.free} />
            </td>
            {PASSES.map((p) => (
              <td key={p.id} className="px-0.5 text-center">
                <Value value={f.passes[p.id]} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

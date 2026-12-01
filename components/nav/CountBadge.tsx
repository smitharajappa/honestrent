/** The small number on Saved and Compare. The words for screen readers come with it. */
export function CountBadge({ count, noun }: { count: number; noun: string }) {
  if (count === 0) return null;
  return (
    <>
      <span
        aria-hidden="true"
        className="figure absolute -top-1.5 left-full -ml-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] leading-none font-bold text-brand-fg"
      >
        {count > 99 ? "99+" : count}
      </span>
      <span className="sr-only">
        {count} {noun},{" "}
      </span>
    </>
  );
}

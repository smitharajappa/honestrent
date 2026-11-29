import { cn } from "./cn";

// Brand teal is for actions and selected states (see DESIGN.md). Badges use one color
// per meaning: green = savings or good, amber = costs added or caution, rose = unlikely,
// grey = unknown, accent = deals.
export type Tone =
  "neutral" | "success" | "warning" | "danger" | "info" | "unlikely" | "accent";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-muted text-text-muted",
  success: "bg-success-soft text-success-text",
  warning: "bg-warning-soft text-warning-text",
  danger: "bg-danger-soft text-danger-text",
  info: "bg-info-soft text-info-text",
  unlikely: "bg-unlikely-soft text-unlikely-text",
  accent: "bg-accent text-accent-fg",
};

type BadgeProps = {
  tone?: Tone;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

/** A small label. Always pairs color with words (and usually an icon). */
export function Badge({ tone = "neutral", icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

/** Marks a made-up test building, so no one takes its prices as real. */
export function SampleBadge({ className }: { className?: string }) {
  return (
    <Badge className={className}>
      <span aria-hidden="true">Sample</span>
      <span className="sr-only">Sample building, made up for testing</span>
    </Badge>
  );
}

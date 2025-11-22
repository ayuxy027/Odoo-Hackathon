interface StatusBadgeProps {
  status: "draft" | "waiting" | "ready" | "done" | "canceled" | "low" | "out";
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const variants = {
    draft: "bg-muted text-muted-foreground border border-border",
    waiting: "bg-warning/10 text-warning border border-warning/30",
    ready: "bg-success/10 text-success border border-success/30",
    done: "bg-success/10 text-success border border-success/30",
    canceled: "bg-destructive/10 text-destructive border border-destructive/30",
    low: "bg-rose-light text-rose border border-rose/30",
    out: "bg-destructive/10 text-destructive border border-destructive/30",
  };

  const labels = {
    draft: "Draft",
    waiting: "Waiting",
    ready: "Ready",
    done: "Done",
    canceled: "Canceled",
    low: "Low Stock",
    out: "Out of Stock",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[status]} shadow-matte`}
    >
      {labels[status]}
    </span>
  );
}

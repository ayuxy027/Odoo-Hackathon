interface StatusBadgeProps {
  status: "draft" | "waiting" | "ready" | "done" | "canceled" | "low" | "out";
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const variants = {
    draft: "bg-muted text-muted-foreground",
    waiting: "bg-yellow-100 text-yellow-700 border border-yellow-300",
    ready: "bg-emerald-100 text-emerald-700 border border-emerald-300",
    done: "bg-emerald-100 text-emerald-700 border border-emerald-300",
    canceled: "bg-red-100 text-red-700 border border-red-300",
    low: "bg-amber-100 text-amber-700 border border-amber-300",
    out: "bg-red-100 text-red-700 border border-red-300",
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
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[status]}`}
    >
      {labels[status]}
    </span>
  );
}

import { useState } from "react";
import { StatusBadge } from "./StatusBadge";
import { Check, ChevronDown } from "lucide-react";

interface StatusDropdownProps {
  currentStatus: "draft" | "waiting" | "ready" | "done" | "canceled";
  onStatusChange: (newStatus: "draft" | "waiting" | "ready" | "done" | "canceled") => void;
  statuses?: Array<"draft" | "waiting" | "ready" | "done" | "canceled">;
  disabled?: boolean;
}

const allStatusOptions: Array<{ value: "draft" | "waiting" | "ready" | "done" | "canceled"; label: string }> = [
  { value: "draft", label: "Draft" },
  { value: "waiting", label: "Waiting" },
  { value: "ready", label: "Ready" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

export function StatusDropdown({ currentStatus, onStatusChange, statuses, disabled = false }: StatusDropdownProps) {
  const statusOptions = statuses 
    ? allStatusOptions.filter(opt => statuses.includes(opt.value))
    : allStatusOptions;
  const [isOpen, setIsOpen] = useState(false);

  const handleStatusChange = (newStatus: "draft" | "waiting" | "ready" | "done" | "canceled") => {
    if (newStatus !== currentStatus) {
      onStatusChange(newStatus);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <StatusBadge status={currentStatus} />
        {!disabled && <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>

      {isOpen && !disabled && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-1 w-40 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-20">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleStatusChange(option.value)}
                className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-gray-100 transition-colors ${
                  currentStatus === option.value ? "bg-indigo-50" : ""
                }`}
              >
                <span>{option.label}</span>
                {currentStatus === option.value && (
                  <Check className="w-4 h-4 text-indigo-600" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}


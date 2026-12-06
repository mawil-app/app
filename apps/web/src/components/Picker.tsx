"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export interface PickerOption {
  id: string;
  label: string;
  icon?: ReactNode;
  note?: string;
}

/** قائمة منسدلة صغيرة بسهم */
export default function Picker({
  value,
  options,
  onChange,
  label,
  align = "start",
  up = false,
}: {
  value: string;
  options: readonly PickerOption[];
  onChange: (id: string) => void;
  label?: string;
  align?: "start" | "end";
  up?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.id === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm transition ${
          open ? "border-brand/40 bg-lav/15 text-ink" : "border-ink/10 bg-bg-2 text-ink-soft hover:border-brand/30 hover:text-ink"
        }`}
      >
        {current.icon}
        <span className="max-w-40 truncate">{current.label}</span>
        <ChevronDown className={`size-3.5 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          className={`pop absolute z-40 max-h-72 w-56 overflow-auto rounded-xl border border-ink/10 bg-bg-2 p-1 shadow-xl shadow-ink/10 ${
            up ? "bottom-full mb-2" : "top-full mt-2"
          } ${align === "start" ? "start-0" : "end-0"}`}
        >
          {label && <li className="px-2.5 pt-1.5 pb-1 text-xs text-ink-dim">{label}</li>}
          {options.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                role="option"
                aria-selected={o.id === value}
                onClick={() => {
                  onChange(o.id);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm text-ink hover:bg-lav/15"
              >
                {o.icon}
                <span className="flex-1">{o.label}</span>
                {o.note && <span className="text-[11px] text-ink-dim">{o.note}</span>}
                {o.id === value && <Check className="size-4 text-brand" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export function AdminNotice({
  notice,
  onDismiss,
}: {
  notice: { type: "success" | "error"; text: string } | null;
  onDismiss?: () => void;
}) {
  if (!notice) return null;
  const isOk = notice.type === "success";
  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 rounded-ui border px-4 py-3 text-xs font-medium ${
        isOk
          ? "border-success bg-paper text-success"
          : "border-warning bg-paper text-mark"
      }`}
    >
      <div className="flex items-center gap-2">
        {isOk ? (
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{notice.text}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer"
        >
          Tutup
        </button>
      ) : null}
    </div>
  );
}

export function AdminInputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  hint?: string;
}) {
  return (
    <label className="block space-y-1 text-xs">
      <span className="font-bold text-ink">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-[40px] w-full rounded-ui border border-rule bg-paper-2 px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
      />
      {hint ? <span className="block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function AdminTextareaField({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-1 text-xs">
      <span className="font-bold text-ink">{label}</span>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-ui border border-rule bg-paper-2 px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
      />
    </label>
  );
}

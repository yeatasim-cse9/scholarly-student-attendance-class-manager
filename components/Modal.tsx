"use client";
import { useEffect, useRef, type ReactNode } from "react";

export default function Modal({ title, onClose, children, labelledBy }: {
  title: string; onClose: () => void; children: ReactNode; labelledBy?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLElement>("button,input,select,textarea")?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);
  return (
    <div className="modalWrap" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={labelledBy || title}
        ref={ref} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({ title, body, confirmLabel, danger, busy, onCancel, onConfirm }: {
  title: string; body: string; confirmLabel: string; danger?: boolean; busy?: boolean;
  onCancel: () => void; onConfirm: () => void;
}) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="muted" style={{ lineHeight: 1.65, marginTop: 10 }}>{body}</p>
      <div className="modalActions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className={"btn" + (danger ? " btn-danger" : "")}
          onClick={onConfirm} disabled={busy}>
          {busy ? "Working…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

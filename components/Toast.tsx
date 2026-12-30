"use client";
import Ic from "./Icons";

export interface ToastItem { id: number; kind: "success" | "error"; text: string }

export default function Toasts({ items }: { items: ToastItem[] }) {
  return (
    <div className="toasts" aria-live="polite" aria-atomic="false">
      {items.map((x) => (
        <div key={x.id} className={"toast " + x.kind} role={x.kind === "error" ? "alert" : "status"}>
          <Ic n={x.kind === "error" ? "alert" : "check"} s={17} />
          <span>{x.text}</span>
        </div>
      ))}
    </div>
  );
}

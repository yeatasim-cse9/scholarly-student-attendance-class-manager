"use client";
import { createContext, useContext } from "react";
import type { AppData, Lang } from "./types";

export interface ConfirmOpts { title: string; body: string; confirmLabel: string; danger?: boolean }
export interface PostOpts { reload?: boolean; success?: string }

export interface AppCtx {
  data: AppData;
  admin: boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  dark: boolean;
  toggleDark: () => void;
  q: string;
  setQ: (v: string) => void;
  post: (body: Record<string, unknown>, opts?: PostOpts) => Promise<boolean>;
  reload: () => Promise<void>;
  toast: (kind: "success" | "error", text: string) => void;
  confirm: (opts: ConfirmOpts) => Promise<boolean>;
  logout: () => Promise<void>;
  schoolName: string;
}

export const Ctx = createContext<AppCtx | null>(null);
export function useApp(): AppCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp outside ScholarlyApp");
  return v;
}

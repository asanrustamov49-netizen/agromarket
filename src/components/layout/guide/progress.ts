"use client";

import { useSyncExternalStore } from "react";

const KEY = "agromarket-tours";
const listeners = new Set<() => void>();

/** Хранилище бывает закрыто настройками браузера: тогда туры просто не отмечаются. */
function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function markDone(id: string): void {
  const done = new Set(read().split(",").filter(Boolean)).add(id);
  try {
    localStorage.setItem(KEY, [...done].join(","));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
}

/** Пройденные туры, запоминаются в этом браузере. */
export const useDoneTours = (): string[] =>
  useSyncExternalStore(subscribe, read, () => "").split(",");

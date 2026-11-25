import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

import { FSY_START_ISO } from "@/lib/constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "?";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? first;
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function formatTime(date: string | Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatDateLong(date: string | Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function formatWeekday(date: string | Date) {
  const label = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
  }).format(new Date(date));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatWeekdayShort(date: string | Date) {
  const label = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
  })
    .format(new Date(date))
    .replace(".", "");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

// Event times are interpreted in America/Sao_Paulo (UTC-3, no DST).
const EVENT_TIME_ZONE = "America/Sao_Paulo";

export function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return parts.replace(" ", "T");
}

export function localToIso(local: string): string {
  return new Date(`${local}:00-03:00`).toISOString();
}

export function toDateKey(date: string | Date) {
  const d = new Date(date);
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/**
 * Normalizes a WhatsApp number to the digits-only international format used by
 * wa.me links. Brazilian local numbers (10 or 11 digits) get the 55 prefix.
 */
export function normalizeWhatsapp(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

export function whatsappHref(value: string): string {
  return `https://wa.me/${normalizeWhatsapp(value)}`;
}

export function formatWhatsapp(value: string): string {
  const digits = normalizeWhatsapp(value);
  const local = digits.startsWith("55") ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return value;
}

// Earliest event date = kickoff do FSY. Falls back to the configured date.
export function getFsyStartIso(events: { start_time: string }[]): string {
  const first = events.reduce<Date | null>((acc, e) => {
    const d = new Date(e.start_time);
    return !acc || d.getTime() < acc.getTime() ? d : acc;
  }, null);
  return first ? first.toISOString() : FSY_START_ISO;
}

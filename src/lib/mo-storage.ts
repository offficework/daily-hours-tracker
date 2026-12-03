const STORAGE_KEY = "moDatesByStaff";

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isoToLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function staffKey(staffNo: string | null): string {
  return staffNo?.trim() || "default";
}

function readMap(): Record<string, string[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function loadMoDatesForStaff(staffNo: string | null): string[] {
  const map = readMap();
  const list = map[staffKey(staffNo)];
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
}

export function saveMoDatesForStaff(staffNo: string | null, isoDates: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const map = readMap();
    const key = staffKey(staffNo);
    const cleaned = [...new Set(isoDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
    if (cleaned.length === 0) {
      delete map[key];
    } else {
      map[key] = cleaned;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors (e.g. private browsing or quota restrictions)
  }
}

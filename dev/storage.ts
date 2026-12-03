import type { ThemeOption } from "./constants";

export const load = (key: string): string | null => localStorage.getItem(key);

export const save = (key: string, value: string) => {
  localStorage.setItem(key, value);
};

export const restore = <A extends readonly [ThemeOption, ...ThemeOption[]]>(
  key: string,
  items: A,
): A[number]["value"] => {
  const saved = load(key);
  return (items.find((item) => item.value === saved) ?? items[0]).value;
};

export const loadJson = <T extends object>(key: string, fallback: T): T => {
  try {
    const parsed: unknown = JSON.parse(load(key) ?? "null");
    return parsed && typeof parsed === "object" ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
};

export const saveJson = (key: string, value: object) => {
  save(key, JSON.stringify(value));
};

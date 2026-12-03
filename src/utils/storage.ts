const STORAGE_KEY = "csl-never-show";
// local date of the last shown teaser
const TEASER_SHOWN_ON_KEY = "csl-teaser-shown-on";
// "<item id>:<variant id>" of the last shown teaser
const TEASER_LAST_KEY = "csl-teaser-last";

// per-site key so dismissing one site does not affect the others
const getTeaserNeverShowKey = (id: string) => `csl-teaser-${id}-never-show`;

export const storage = {
  getNeverShow(): boolean {
    try {
      const value = localStorage.getItem(STORAGE_KEY) === "true";
      if (value) console.info("[cross-service-link]: never show set");
      return value;
    } catch {
      return false;
    }
  },
  setNeverShow(value: boolean): void {
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      console.warn("[cross-service-link]: local storage not available");
    }
  },
  getTeaserNeverShow(id: string): boolean {
    try {
      return localStorage.getItem(getTeaserNeverShowKey(id)) === "true";
    } catch {
      return false;
    }
  },
  setTeaserNeverShow(id: string): void {
    try {
      localStorage.setItem(getTeaserNeverShowKey(id), "true");
    } catch {
      console.warn("[cross-service-link]: local storage not available");
    }
  },
  getTeaserShownOn(): string | null {
    try {
      return localStorage.getItem(TEASER_SHOWN_ON_KEY);
    } catch {
      return null;
    }
  },
  setTeaserShownOn(date: string): void {
    try {
      localStorage.setItem(TEASER_SHOWN_ON_KEY, date);
    } catch {
      console.warn("[cross-service-link]: local storage not available");
    }
  },
  getTeaserLast(): string | null {
    try {
      return localStorage.getItem(TEASER_LAST_KEY);
    } catch {
      return null;
    }
  },
  setTeaserLast(value: string): void {
    try {
      localStorage.setItem(TEASER_LAST_KEY, value);
    } catch {
      console.warn("[cross-service-link]: local storage not available");
    }
  },
};

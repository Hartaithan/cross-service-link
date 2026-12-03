import { items } from "../constants/items";
import { storage } from "../utils/storage";
import { getHostId } from "../utils/utm";
import { afterplat } from "./afterplat";

export interface TeaserPick {
  item: CrossServiceLink.Item;
  content: CrossServiceLink.TeaserContent;
}

type TeaserToggles = Record<string, boolean>;

// teaser variants by item id from items.ts
export const teasers: Partial<
  Record<string, CrossServiceLink.TeaserVariant[]>
> = {
  afterplat,
};

// reads the VITE_TEASERS json object, anything invalid disables all teasers
const parseToggles = (): TeaserToggles => {
  try {
    const parsed: unknown = JSON.parse(import.meta.env.VITE_TEASERS ?? "");
    if (typeof parsed !== "object" || parsed === null) return {};
    if (Array.isArray(parsed)) return {};
    return parsed as TeaserToggles;
  } catch {
    return {};
  }
};

const toggles = parseToggles();

// items with registered variants whose key is true in VITE_TEASERS
export const getTeaserItems = (): CrossServiceLink.Item[] => {
  return items.filter(
    (item) => toggles[item.id] === true && teasers[item.id] !== undefined,
  );
};

// collects non-null variants of enabled sites, skipping the host site and dismissed sites
export const buildTeaserPool = (data: CrossServiceLink.TeaserData) => {
  const hostId = getHostId();
  const pool: TeaserPick[] = [];
  for (const item of getTeaserItems()) {
    if (item.id === hostId || storage.getTeaserNeverShow(item.id)) continue;
    for (const variant of teasers[item.id] ?? []) {
      const content = variant(data);
      if (content) pool.push({ item, content });
    }
  }
  return pool;
};

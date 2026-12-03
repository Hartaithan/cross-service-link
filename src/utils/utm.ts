import { items } from "../constants/items";

interface UtmOptions {
  campaign: string;
  path?: string;
  content?: string;
}

// id of the item matching the current origin, hostname when none matches
export const getHostId = (): string => {
  const origin = window.location.origin;
  const current = items.find((item) => item.link === origin);
  return current?.id ?? window.location.hostname;
};

export const buildUtmUrl = (link: string, options: UtmOptions): string => {
  const url = options.path ? new URL(options.path, link) : new URL(link);
  url.searchParams.set("utm_source", getHostId());
  url.searchParams.set("utm_medium", "cross-service-link");
  url.searchParams.set("utm_campaign", options.campaign);
  if (options.content) url.searchParams.set("utm_content", options.content);
  return url.toString();
};

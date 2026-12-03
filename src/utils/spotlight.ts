const DAY_MS = 24 * 60 * 60 * 1000;

export const isSpotlightActive = (
  spotlight: CrossServiceLink.Spotlight | null,
): boolean => {
  if (!spotlight) return false;
  const start = Date.parse(spotlight.added_at);
  if (Number.isNaN(start)) return false;
  const now = Date.now();
  return now >= start && now < start + spotlight.duration * DAY_MS;
};

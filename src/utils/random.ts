// picks a random entry, skipping excluded ones while other entries remain
export const pickRandom = <T>(
  list: T[],
  isExcluded: (entry: T) => boolean,
): T | null => {
  if (list.length === 0) return null;
  const rest = list.filter((entry) => !isExcluded(entry));
  const candidates = rest.length > 0 ? rest : list;
  return candidates[Math.floor(Math.random() * candidates.length)];
};

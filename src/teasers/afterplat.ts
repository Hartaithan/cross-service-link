import { formatNumber, pluralize } from "../utils/format";

type Variant = CrossServiceLink.TeaserVariant;

const platWorth: Variant = ({ profile }) => {
  const { platinum } = profile.counts;
  if (platinum < 1) return null;
  return {
    id: "plat-worth",
    title: `${pluralize(platinum, "platinum", "platinums")}.`,
    subtitle: "How many badges is that worth?",
    cta: "Find out",
    path: "/",
  };
};

const trophyValue: Variant = ({ profile }) => {
  const { total } = profile.counts;
  if (total < 1) return null;
  return {
    id: "trophy-value",
    title: `${pluralize(total, "trophy", "trophies")}.`,
    subtitle: "They might be worth more than you think",
    cta: "Check my trophies",
    path: "/",
  };
};

const leaderboard: Variant = ({ profile }) => {
  const { total } = profile.counts;
  if (total < 1) return null;
  return {
    id: "leaderboard",
    title: `${pluralize(total, "trophy", "trophies")}.`,
    subtitle: "Where would that put you on a leaderboard?",
    cta: "See the leaderboard",
    path: "/leaderboard",
  };
};

const psnName: Variant = ({ profile }) => {
  return {
    id: "psn-name",
    title: `Is there a trophy named after ${profile.name}?`,
    subtitle: "Challenges can be built around a name",
    cta: "Check name",
    path: "/",
  };
};

const golds: Variant = ({ profile }) => {
  const { gold } = profile.counts;
  if (gold < 1) return null;
  return {
    id: "golds",
    title: `${pluralize(gold, "gold", "golds")}.`,
    subtitle: "Platinums get the glory. Challenges can count golds too",
    cta: "Find out",
    path: "/",
  };
};

const platsSoFar: Variant = ({ profile }) => {
  const { platinum } = profile.counts;
  if (platinum < 1) return null;
  return {
    id: "plats-so-far",
    title: `${pluralize(platinum, "platinum", "platinums")} so far.`,
    subtitle: "Ready for a challenge PSN doesn't have?",
    cta: "See the challenges",
    path: "/",
  };
};

const trophiesDone: Variant = ({ profile }) => {
  const { total } = profile.counts;
  if (total < 1) return null;
  return {
    id: "trophies-done",
    title: `${pluralize(total, "trophy", "trophies")} done.`,
    subtitle: "Hunters build challenges for lists like yours",
    cta: "Find out",
    path: "/",
  };
};

const beyondPlats: Variant = ({ profile }) => {
  const diff = profile.counts.total - profile.counts.platinum;
  if (diff < 1) return null;
  return {
    id: "beyond-plats",
    title: `${pluralize(diff, "trophy that isn't a platinum", "trophies that aren't platinums")}.`,
    subtitle: "Not every challenge needs a platinum",
    cta: "See the challenges",
    path: "/",
  };
};

const levelReached: Variant = ({ profile }) => {
  if (profile.level < 1) return null;
  return {
    id: "level-reached",
    title: `Level ${formatNumber(profile.level)} reached.`,
    subtitle: "What's the goal after that?",
    cta: "See the challenges",
    path: "/",
  };
};

const nextChallenge: Variant = ({ profile }) => {
  const { platinum } = profile.counts;
  if (platinum < 1) return null;
  return {
    id: "next-challenge",
    title: `${pluralize(platinum, "platinum", "platinums")} done.`,
    subtitle: "What's the next challenge?",
    cta: "See the challenges",
    path: "/",
  };
};

const justPsnId: Variant = ({ profile }) => ({
  id: "just-psn-id",
  title: `${profile.name}.`,
  subtitle: "That's all Afterplat needs to check your trophies",
  cta: "Check name",
  path: "/",
});

const azLetters: Variant = ({ extra }) => {
  const letters = extra?.letters;
  if (!letters) return null;
  if (letters.done <= 0 || letters.done >= letters.total) return null;
  return {
    id: "az-letters",
    title: `${formatNumber(letters.done)} of ${formatNumber(letters.total)} letters.`,
    subtitle: "A full alphabet can be a badge on Afterplat",
    cta: "See the challenges",
    path: "/",
  };
};

const azFull: Variant = ({ extra }) => {
  const letters = extra?.letters;
  if (!letters) return null;
  if (letters.total <= 0 || letters.done !== letters.total) return null;
  return {
    id: "az-full",
    title: `${formatNumber(letters.done)} of ${formatNumber(letters.total)}. All of them.`,
    subtitle: "What's harder than A to Z?",
    cta: "See the challenges",
    path: "/",
  };
};

const calendarMonths: Variant = ({ extra }) => {
  const months = extra?.activeMonths;
  if (months === undefined || months < 1) return null;
  return {
    id: "calendar-months",
    title: `Platinums in ${formatNumber(months)} of 12 months.`,
    subtitle: "Streaks like that can be badges on Afterplat",
    cta: "See the challenges",
    path: "/",
  };
};

const calendarBestDay: Variant = ({ extra }) => {
  const day = extra?.bestDay;
  if (day === undefined || day < 2) return null;
  return {
    id: "calendar-best-day",
    title: `${formatNumber(day)} platinums in one day.`,
    subtitle: "Hunters turn days like that into badges",
    cta: "See the challenges",
    path: "/",
  };
};

const completion: Variant = ({ extra }) => {
  if (extra?.completion === undefined) return null;
  const value = Math.round(extra.completion);
  if (value < 1) return null;
  return {
    id: "completion",
    title: `${formatNumber(value)}% complete.`,
    subtitle: "Completion goals can be badges on Afterplat",
    cta: "See the challenges",
    path: "/",
  };
};

export const afterplat: CrossServiceLink.TeaserVariant[] = [
  platWorth,
  trophyValue,
  leaderboard,
  psnName,
  golds,
  platsSoFar,
  trophiesDone,
  beyondPlats,
  levelReached,
  nextChallenge,
  justPsnId,
  azLetters,
  azFull,
  calendarMonths,
  calendarBestDay,
  completion,
];

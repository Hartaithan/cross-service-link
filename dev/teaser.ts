import { getElement } from "./dom";

const mock = {
  profile: {
    name: "TrophyHunter",
    level: 412,
    counts: {
      platinum: 87,
      gold: 1200,
      silver: 2600,
      bronze: 9000,
      total: 12887,
    },
  },
  extra: {
    letters: { done: 23, total: 26 },
    activeMonths: 9,
    bestDay: 4,
    completion: 62.4,
  },
};

const clearTeaserStorage = (keep: string[] = []) => {
  Object.keys(localStorage)
    .filter((key) => key.startsWith("csl-teaser-") && !keep.includes(key))
    .forEach((key) => localStorage.removeItem(key));
};

const profileNames = ["TrophyHunter", "PlatChaser", "GoldDigger"];

export const initTeaserControls = (widget: CrossServiceLink.Api) => {
  getElement("show-teaser", HTMLButtonElement).addEventListener("click", () => {
    widget.showTeaser(mock);
  });

  getElement("clear-teaser", HTMLButtonElement).addEventListener(
    "click",
    () => {
      clearTeaserStorage();
    },
  );

  let nextTeaserCount = 0;

  // lifts the daily and dismiss limits and switches the profile name so every click picks a new variant
  getElement("next-teaser", HTMLButtonElement).addEventListener("click", () => {
    clearTeaserStorage(["csl-teaser-last"]);
    nextTeaserCount += 1;
    const name = profileNames[nextTeaserCount % profileNames.length];
    widget.showTeaser({ ...mock, profile: { ...mock.profile, name } });
  });
};

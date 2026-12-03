import type { ThemeOption } from "./constants";
import { SITE_THEMES, WIDGET_THEMES } from "./constants";

const SITE_KEY = "csl-sandbox-site-theme";
const WIDGET_KEY = "csl-sandbox-widget-theme";

const getElement = <T extends HTMLElement>(
  id: string,
  type: new () => T,
): T => {
  const element = document.getElementById(id);
  if (!(element instanceof type)) {
    throw new Error(`#${id} must be a ${type.name}`);
  }
  return element;
};

const siteGroup = getElement("site-theme", HTMLDivElement);
const widgetGroup = getElement("widget-theme", HTMLDivElement);
const themeLink = getElement("sandbox-theme", HTMLLinkElement);

const restore = <A extends readonly [ThemeOption, ...ThemeOption[]]>(
  key: string,
  items: A,
): A[number]["value"] => {
  const saved = localStorage.getItem(key);
  return (items.find((item) => item.value === saved) ?? items[0]).value;
};

// render a single-choice radio segment per item and report the picked value
const renderSegments = <T extends ThemeOption>(
  group: HTMLElement,
  items: readonly T[],
  selected: T["value"],
  onChange: (value: T["value"]) => void,
) => {
  items.forEach((item) => {
    const segment = document.createElement("label");
    segment.className = "segment";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = group.id;
    input.value = item.value;
    input.checked = item.value === selected;
    const text = document.createElement("span");
    text.textContent = item.label;
    segment.append(input, text);
    group.appendChild(segment);
  });
  group.addEventListener("change", (event) => {
    if (event.target instanceof HTMLInputElement) {
      onChange(event.target.value as T["value"]);
    }
  });
};

const applySiteTheme = (value: string) => {
  themeLink.href = `/dev/themes/${value}.css`;
};

let widgetTheme = restore(WIDGET_KEY, WIDGET_THEMES);
const siteTheme = restore(SITE_KEY, SITE_THEMES);
applySiteTheme(siteTheme);

renderSegments(siteGroup, SITE_THEMES, siteTheme, (value) => {
  localStorage.setItem(SITE_KEY, value);
  applySiteTheme(value);
});

const widget = window.CrossServiceLink;
if (!widget) throw new Error("CrossServiceLink is not loaded");

renderSegments(widgetGroup, WIDGET_THEMES, widgetTheme, (value) => {
  widgetTheme = value;
  localStorage.setItem(WIDGET_KEY, value);
  widget.setTheme(value);
});

widget.init({
  target: "#app",
  onEvent: (event) => console.log("widget event", event),
  theme: widgetTheme,
});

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

getElement("show-teaser", HTMLButtonElement).addEventListener("click", () => {
  widget.showTeaser(mock);
});

const clearTeaserStorage = (keep: string[] = []) => {
  Object.keys(localStorage)
    .filter((key) => key.startsWith("csl-teaser-") && !keep.includes(key))
    .forEach((key) => localStorage.removeItem(key));
};

getElement("clear-teaser", HTMLButtonElement).addEventListener("click", () => {
  clearTeaserStorage();
});

const profileNames = ["TrophyHunter", "PlatChaser", "GoldDigger"];
let nextTeaserCount = 0;

// lifts the daily and dismiss limits and switches the profile name so every click picks a new variant
getElement("next-teaser", HTMLButtonElement).addEventListener("click", () => {
  clearTeaserStorage(["csl-teaser-last"]);
  nextTeaserCount += 1;
  const name = profileNames[nextTeaserCount % profileNames.length];
  widget.showTeaser({ ...mock, profile: { ...mock.profile, name } });
});

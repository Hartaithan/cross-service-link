import { SITE_THEMES, WIDGET_THEMES } from "./constants";
import { getElement, renderSegments } from "./dom";
import { restore, save } from "./storage";

const SITE_KEY = "csl-sandbox-site-theme";
const WIDGET_KEY = "csl-sandbox-widget-theme";

export const initThemes = (widget: CrossServiceLink.Api) => {
  const themeLink = getElement("sandbox-theme", HTMLLinkElement);

  const applySiteTheme = (value: string) => {
    themeLink.href = `/dev/themes/${value}.css`;
  };

  const siteTheme = restore(SITE_KEY, SITE_THEMES);
  applySiteTheme(siteTheme);

  renderSegments(
    getElement("site-theme", HTMLDivElement),
    SITE_THEMES,
    siteTheme,
    (value) => {
      save(SITE_KEY, value);
      applySiteTheme(value);
    },
  );

  const widgetTheme = restore(WIDGET_KEY, WIDGET_THEMES);

  renderSegments(
    getElement("widget-theme", HTMLDivElement),
    WIDGET_THEMES,
    widgetTheme,
    (value) => {
      save(WIDGET_KEY, value);
      widget.setTheme(value);
    },
  );

  return widgetTheme;
};

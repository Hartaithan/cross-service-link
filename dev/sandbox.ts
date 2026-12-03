import { initPosition } from "./position";
import { initTeaserControls } from "./teaser";
import { initThemes } from "./theme";

const widget = window.CrossServiceLink;
if (!widget) throw new Error("CrossServiceLink is not loaded");

const widgetTheme = initThemes(widget);
initPosition();

widget.init({
  target: "#app",
  onEvent: (event) => console.log("widget event", event),
  theme: widgetTheme,
});

initTeaserControls(widget);

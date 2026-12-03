export interface ThemeOption {
  readonly value: string;
  readonly label: string;
}

export interface WidgetTheme {
  value: CrossServiceLink.Theme;
  label: string;
}

export const POSITION_FIELDS = [
  "top",
  "right",
  "bottom",
  "left",
  "width",
  "max-height",
] as const;

export type PositionField = (typeof POSITION_FIELDS)[number];

export type PositionValues = Record<PositionField, string>;

const positionValues = (
  top: string,
  right: string,
  bottom: string,
  left: string,
  width: string,
): PositionValues => ({
  top,
  right,
  bottom,
  left,
  width,
  "max-height": "",
});

export const EMPTY_POSITION = positionValues("", "", "", "", "");

export const POSITION_PRESETS: readonly {
  label: string;
  values: PositionValues;
}[] = [
  {
    label: "top-left",
    values: positionValues("1.5rem", "auto", "auto", "1.5rem", "20rem"),
  },
  {
    label: "top",
    values: positionValues("0.5rem", "0.5rem", "auto", "0.5rem", "auto"),
  },
  {
    label: "top-right",
    values: positionValues("1.5rem", "1.5rem", "auto", "auto", "20rem"),
  },
  {
    label: "bottom-left",
    values: positionValues("auto", "auto", "1.5rem", "1.5rem", "20rem"),
  },
  {
    label: "bottom",
    values: positionValues("auto", "0.5rem", "0.5rem", "0.5rem", "auto"),
  },
  {
    label: "bottom-right",
    values: positionValues("auto", "1.5rem", "1.5rem", "auto", "20rem"),
  },
];

export type PositionScope = "both" | "widget" | "teaser";

export const POSITION_SCOPES = [
  { value: "both", label: "both", selector: ":root" },
  { value: "widget", label: "widget", selector: "#csl-widget-host" },
  { value: "teaser", label: "teaser", selector: "#csl-teaser-host" },
] as const satisfies readonly {
  value: PositionScope;
  label: string;
  selector: string;
}[];

export const MOCK_NAVS = [
  { value: "none", label: "none" },
  { value: "top", label: "top" },
  { value: "bottom", label: "bottom" },
] as const;

export const SITE_THEMES = [
  { value: "neutral-light", label: "neutral-light" },
  { value: "neutral-dark", label: "neutral-dark" },
  { value: "blue-dark", label: "blue-dark" },
  { value: "violet", label: "violet" },
  { value: "crimson-dark", label: "crimson-dark" },
] as const;

export const WIDGET_THEMES = [
  { value: "inherit", label: "inherit" },
  { value: "dark", label: "dark" },
  { value: "light", label: "light" },
] as const satisfies readonly WidgetTheme[];

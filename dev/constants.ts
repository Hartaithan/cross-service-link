export interface ThemeOption {
  readonly value: string;
  readonly label: string;
}

export interface WidgetTheme {
  value: CrossServiceLink.Theme;
  label: string;
}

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

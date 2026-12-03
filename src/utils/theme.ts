// sets data-theme on the host, "inherit" removes it so host tokens apply
export const applyTheme = (
  host: HTMLElement,
  theme: CrossServiceLink.Theme,
) => {
  if (theme !== "inherit") host.dataset.theme = theme;
  else delete host.dataset.theme;
};

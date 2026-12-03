import type { ThemeOption } from "./constants";

export const getElement = <T extends HTMLElement>(
  id: string,
  type: new () => T,
): T => {
  const element = document.getElementById(id);
  if (!(element instanceof type)) {
    throw new Error(`#${id} must be a ${type.name}`);
  }
  return element;
};

// render a single-choice radio segment per item and report the picked value
export const renderSegments = <T extends ThemeOption>(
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

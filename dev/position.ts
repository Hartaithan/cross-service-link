import type { PositionScope, PositionValues } from "./constants";
import {
  EMPTY_POSITION,
  MOCK_NAVS,
  POSITION_FIELDS,
  POSITION_PRESETS,
  POSITION_SCOPES,
} from "./constants";
import { getElement, renderSegments } from "./dom";
import { loadJson, restore, save, saveJson } from "./storage";

const POSITION_KEY = "csl-sandbox-position-v2";
const MOCK_NAV_KEY = "csl-sandbox-mock-nav";

type PositionState = Record<PositionScope, PositionValues>;

const loadState = (): PositionState => {
  const saved = loadJson<
    Partial<Record<PositionScope, Partial<PositionValues>>>
  >(POSITION_KEY, {});
  return {
    both: { ...EMPTY_POSITION, ...saved.both },
    widget: { ...EMPTY_POSITION, ...saved.widget },
    teaser: { ...EMPTY_POSITION, ...saved.teaser },
  };
};

// build one css rule per scope with only the non-empty variables
const buildCss = (state: PositionState) =>
  POSITION_SCOPES.map(({ value, selector }) => {
    const lines = POSITION_FIELDS.filter((field) => state[value][field].trim())
      .map((field) => `  --csl-${field}: ${state[value][field].trim()};`)
      .join("\n");
    return lines ? `${selector} {\n${lines}\n}` : "";
  })
    .filter(Boolean)
    .join("\n\n");

const initMockNav = () => {
  const bar = getElement("mock-nav-bar", HTMLDivElement);

  const apply = (value: string) => {
    bar.hidden = value === "none";
    bar.dataset.edge = value;
  };

  const selected = restore(MOCK_NAV_KEY, MOCK_NAVS);
  apply(selected);

  renderSegments(
    getElement("mock-nav", HTMLDivElement),
    MOCK_NAVS,
    selected,
    (value) => {
      save(MOCK_NAV_KEY, value);
      apply(value);
    },
  );
};

export const initPosition = () => {
  const state = loadState();

  const style = document.createElement("style");
  style.id = "csl-sandbox-position";
  document.head.appendChild(style);

  const table = getElement("position-table", HTMLDivElement);
  const inputs = new Map<string, HTMLInputElement>();
  const headers = new Map<PositionScope, HTMLElement>();

  const cellKey = (scope: PositionScope, field: string) => `${scope}:${field}`;

  // refresh column markers and the placeholders that show the value inherited from both
  const refresh = () => {
    POSITION_SCOPES.forEach(({ value: scope }) => {
      const active = POSITION_FIELDS.some((field) =>
        state[scope][field].trim(),
      );
      headers.get(scope)?.classList.toggle("position-active", active);
      POSITION_FIELDS.forEach((field) => {
        const input = inputs.get(cellKey(scope, field));
        if (!input) return;
        input.placeholder =
          scope === "both" ? "default" : state.both[field].trim() || "default";
      });
    });
  };

  const syncInputs = (scope: PositionScope) => {
    POSITION_FIELDS.forEach((field) => {
      const input = inputs.get(cellKey(scope, field));
      if (input) input.value = state[scope][field];
    });
  };

  const render = () => {
    style.textContent = buildCss(state);
    saveJson(POSITION_KEY, state);
    refresh();
  };

  const fill = (scope: PositionScope, values: PositionValues) => {
    state[scope] = { ...values };
    syncInputs(scope);
    render();
  };

  table.appendChild(document.createElement("span"));

  POSITION_SCOPES.forEach(({ value: scope, label }) => {
    const name = document.createElement("span");
    name.className = "position-name";
    name.textContent = label;
    headers.set(scope, name);
    table.appendChild(name);
  });

  const presetLabel = document.createElement("span");
  presetLabel.className = "position-label";
  presetLabel.textContent = "preset";
  table.appendChild(presetLabel);

  POSITION_SCOPES.forEach(({ value: scope, label }) => {
    const tools = document.createElement("div");
    tools.className = "position-tools";
    const select = document.createElement("select");
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "preset";
    select.appendChild(placeholder);
    POSITION_PRESETS.forEach((preset, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = preset.label;
      select.appendChild(option);
    });
    select.addEventListener("change", () => {
      const preset = POSITION_PRESETS[Number(select.value)];
      if (select.value && preset) fill(scope, preset.values);
      select.value = "";
    });
    const reset = document.createElement("button");
    reset.type = "button";
    reset.textContent = "x";
    reset.title = `clear ${label}`;
    reset.addEventListener("click", () => fill(scope, EMPTY_POSITION));
    tools.append(select, reset);
    table.appendChild(tools);
  });

  POSITION_FIELDS.forEach((field) => {
    const label = document.createElement("span");
    label.className = "position-label";
    label.textContent = field;
    table.appendChild(label);
    POSITION_SCOPES.forEach(({ value: scope }) => {
      const input = document.createElement("input");
      input.type = "text";
      input.value = state[scope][field];
      input.addEventListener("input", () => {
        state[scope][field] = input.value;
        render();
      });
      inputs.set(cellKey(scope, field), input);
      table.appendChild(input);
    });
  });

  render();
  initMockNav();
};

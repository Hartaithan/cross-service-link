import { items } from "../constants/items";
import { Modal } from "../modal";
import base from "../styles/base.css?inline";
import { animateExit } from "../utils/animation";
import { delay } from "../utils/async";
import {
  createTemplate,
  EventManager,
  renderTemplate,
  resolveElement,
} from "../utils/dom";
import { isSpotlightActive } from "../utils/spotlight";
import { storage } from "../utils/storage";
import item from "./item.html?raw";
import css from "./styles.css?inline";
import html from "./template.html?raw";

export class CrossServiceLink {
  private static instance: CrossServiceLink | null = null;
  private options!: CrossServiceLink.Options;
  private host!: HTMLElement;
  private root!: ShadowRoot;
  private modal!: Modal;
  private mounted = false;
  private aborted = false;
  private eventManager = new EventManager();
  private theme: CrossServiceLink.Theme = "dark";

  constructor(options: CrossServiceLink.Options) {
    if (CrossServiceLink.instance) return CrossServiceLink.instance;
    CrossServiceLink.instance = this;
    this.options = options;
    console.info("[cross-service-link]: widget initialized");
  }

  async mount(onMounted?: () => void) {
    if (this.mounted) return;
    if (storage.getNeverShow()) return;
    this.aborted = false;
    await delay(1500);
    if (this.aborted) return;
    if (this.mounted) return;
    if (storage.getNeverShow()) return;
    const target = resolveElement(this.options.target);
    this.host = document.createElement("div");
    this.host.id = "csl-host";
    this.host.popover = "manual";
    this.theme = this.options?.theme || "dark";
    if (this.theme !== "inherit") this.host.dataset.theme = this.theme;
    target.appendChild(this.host);
    this.root = this.host.attachShadow({ mode: "open" });
    this.modal = new Modal({
      root: this.root,
      onEvent: this.emit,
      scrollLock: this.options.scrollLock,
    });
    this.render();
    // render in the top layer above any host page stacking context
    if ("showPopover" in this.host) this.host.showPopover();
    this.attachEvents();
    this.mounted = true;
    this.emit({ type: "widget_show" });
    onMounted?.();
    console.info("[cross-service-link]: widget mounted");
  }

  async unmount() {
    this.aborted = true;
    if (!this.mounted) return;
    if (CrossServiceLink.instance === this) CrossServiceLink.instance = null;
    await animateExit(this.host, "csl-exit");
    this.eventManager.removeAll();
    this.modal.close();
    this.host.remove();
    this.mounted = false;
    console.info("[cross-service-link]: widget unmounted");
  }

  setTheme(theme: CrossServiceLink.Theme) {
    this.theme = theme;
    if (theme !== "inherit") this.host.dataset.theme = theme;
    else delete this.host.dataset.theme;
  }

  private getFilteredItems() {
    const origin = window.location.origin;
    return items.filter((item) => item.link !== origin);
  }

  private renderItems() {
    const container = this.root.getElementById("csl-items");
    if (!container) return;
    const filtered = this.getFilteredItems();
    container.innerHTML = filtered
      .map((i, index) =>
        renderTemplate(item, {
          index,
          short_title: i.short_title,
          description: i.description,
          new: isSpotlightActive(i.spotlight) ? " csl-widget-item--new" : "",
        }),
      )
      .join("");
  }

  private render() {
    const styles = document.createElement("style");
    styles.textContent = base + css;
    this.root.appendChild(styles);
    const template = createTemplate(html);
    this.root.appendChild(template);
    this.renderItems();
    console.info("[cross-service-link]: widget render");
  }

  private emit = (event: CrossServiceLink.Event) => {
    try {
      this.options.onEvent?.(event);
    } catch (error) {
      console.error("[cross-service-link]: onEvent failed", error);
    }
  };

  private handleItemClick = (e: Event) => {
    const target = e.currentTarget as HTMLElement;
    const index = parseInt(target.dataset.index || "0", 10);
    this.modal.open(index);
  };

  private handleViewClick = () => {
    this.emit({ type: "widget_learn_more_click" });
    this.modal.open();
  };

  private handleCloseClick = () => {
    this.emit({ type: "widget_close_click" });
    this.unmount();
  };

  private handleNeverShowClick = () => {
    this.emit({ type: "widget_never_show_click" });
    storage.setNeverShow(true);
    this.unmount();
    console.info("[cross-service-link]: never show enabled");
  };

  private attachEvents() {
    const items = this.root.querySelectorAll(".csl-widget-item");
    for (const item of items) {
      this.eventManager.add(item as HTMLElement, "click", this.handleItemClick);
    }
    const view = this.root.getElementById("csl-view");
    this.eventManager.add(view, "click", this.handleViewClick);
    const close = this.root.getElementById("csl-close");
    this.eventManager.add(close, "click", this.handleCloseClick);
    const neverShow = this.root.getElementById("csl-never-show");
    this.eventManager.add(neverShow, "click", this.handleNeverShowClick);
  }
}

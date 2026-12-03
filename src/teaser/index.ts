import base from "../styles/base.css?inline";
import { buildTeaserPool, type TeaserPick } from "../teasers";
import { animateExit } from "../utils/animation";
import { getLocalDate } from "../utils/date";
import { createTemplate, EventManager, resolveElement } from "../utils/dom";
import { pickRandom } from "../utils/random";
import { storage } from "../utils/storage";
import { applyTheme } from "../utils/theme";
import { buildUtmUrl } from "../utils/utm";
import css from "./styles.css?inline";
import html from "./template.html?raw";

interface TeaserOptions {
  target?: string | HTMLElement;
  theme: CrossServiceLink.Theme;
  emit: (event: CrossServiceLink.Event) => void;
}

export class Teaser {
  private options: TeaserOptions;
  private host: HTMLElement | null = null;
  private root!: ShadowRoot;
  private eventManager = new EventManager();
  private theme: CrossServiceLink.Theme;
  private itemId = "";
  private variantId = "";
  private profileName = "";

  constructor(options: TeaserOptions) {
    this.options = options;
    this.theme = options.theme;
  }

  get visible() {
    return this.host !== null;
  }

  // picks a variant and renders it; re-renders in place when already visible for another profile
  show(data: CrossServiceLink.TeaserData): boolean {
    const visible = this.visible;
    if (visible && data.profile.name === this.profileName) return true;
    const today = getLocalDate();
    // one teaser per day across all sites
    if (!visible && storage.getTeaserShownOn() === today) return false;
    const pick = this.pick(data);
    if (!pick) return false;
    storage.setTeaserShownOn(today);
    storage.setTeaserLast(`${pick.item.id}:${pick.content.id}`);
    if (!visible) this.mount();
    this.profileName = data.profile.name;
    this.fill(pick);
    this.options.emit({
      type: "teaser_show",
      item: pick.item.id,
      variant: pick.content.id,
    });
    console.info("[cross-service-link]: teaser shown");
    return true;
  }

  async hide() {
    const host = this.host;
    if (!host) return;
    this.host = null;
    this.profileName = "";
    this.eventManager.removeAll();
    await animateExit(host, "csl-exit");
    host.remove();
    console.info("[cross-service-link]: teaser hidden");
  }

  setTheme(theme: CrossServiceLink.Theme) {
    this.theme = theme;
    if (!this.host) return;
    applyTheme(this.host, theme);
  }

  // collects variants of enabled sites with non-null content and picks one at random
  private pick(data: CrossServiceLink.TeaserData): TeaserPick | null {
    const pool = buildTeaserPool(data);
    const last = storage.getTeaserLast();
    return pickRandom(pool, (p) => `${p.item.id}:${p.content.id}` === last);
  }

  private mount() {
    const target = resolveElement(this.options.target);
    this.host = document.createElement("div");
    this.host.id = "csl-teaser-host";
    this.host.popover = "manual";
    applyTheme(this.host, this.theme);
    target.appendChild(this.host);
    this.root = this.host.attachShadow({ mode: "open" });
    const styles = document.createElement("style");
    styles.textContent = base + css;
    this.root.appendChild(styles);
    this.root.appendChild(createTemplate(html));
    // render in the top layer above any host page stacking context
    if ("showPopover" in this.host) this.host.showPopover();
    this.attachEvents();
  }

  private fill({ item, content }: TeaserPick) {
    this.itemId = item.id;
    this.variantId = content.id;
    this.setText("csl-teaser-label", item.title);
    this.setText("csl-teaser-title", content.title);
    this.setText("csl-teaser-subtitle", content.subtitle);
    this.setText("csl-teaser-cta-text", content.cta);
    const cta = this.root.getElementById("csl-teaser-cta");
    if (cta instanceof HTMLAnchorElement) {
      // link carries utm params; profile data is never put in the url
      cta.href = buildUtmUrl(item.link, {
        path: content.path,
        campaign: "teaser",
        content: `${item.id}:${content.id}`,
      });
    }
  }

  private setText(id: string, text: string) {
    const element = this.root.getElementById(id);
    if (element) element.textContent = text;
  }

  private emitTeaser(
    type: "teaser_click" | "teaser_close_click" | "teaser_never_show_click",
  ) {
    this.options.emit({ type, item: this.itemId, variant: this.variantId });
  }

  private handleCloseClick = () => {
    this.emitTeaser("teaser_close_click");
    this.hide();
  };

  // the link opens in a new tab, the site is not offered again
  private handleCtaClick = () => {
    this.emitTeaser("teaser_click");
    storage.setTeaserNeverShow(this.itemId);
    this.hide();
  };

  private handleNeverShowClick = () => {
    this.emitTeaser("teaser_never_show_click");
    storage.setTeaserNeverShow(this.itemId);
    this.hide();
    console.info("[cross-service-link]: teaser never show enabled");
  };

  private attachEvents() {
    const close = this.root.getElementById("csl-teaser-close");
    this.eventManager.add(close, "click", this.handleCloseClick);
    const cta = this.root.getElementById("csl-teaser-cta");
    this.eventManager.add(cta, "click", this.handleCtaClick);
    const never = this.root.getElementById("csl-teaser-never");
    this.eventManager.add(never, "click", this.handleNeverShowClick);
  }
}

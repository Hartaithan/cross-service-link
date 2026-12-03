import { Widget } from "./widget";

type Method = keyof CrossServiceLink.Api;
// a method call recorded by the loader stub before the bundle loaded
type QueuedCall = [Method, ArrayLike<unknown>];
// the loader stub: same methods as the api, plus the queue of recorded calls
type Stub = Partial<CrossServiceLink.Api> & { q?: QueuedCall[] };

// the only widget on the page, created by init
let widget: Widget | null = null;
// theme and teaser passed before init, applied when init runs
let pendingTheme: CrossServiceLink.Theme | null = null;
let pendingTeaser: CrossServiceLink.TeaserData | null = null;

const api: CrossServiceLink.Api = {
  // mounts the widget once; repeated calls are ignored
  init(options = {}) {
    if (widget) return;
    widget = new Widget(options);
    if (pendingTheme) widget.setTheme(pendingTheme);
    widget.mount();
    if (pendingTeaser) widget.showTeaser(pendingTeaser);
  },
  // shows the teaser now, or keeps it for init
  showTeaser(data) {
    if (widget) widget.showTeaser(data);
    else pendingTeaser = data;
  },
  // applies the theme now and keeps it for a later init
  setTheme(theme) {
    pendingTheme = theme;
    widget?.setTheme(theme);
  },
  // removes the widget and teaser and resets state so init can mount again
  destroy() {
    widget?.unmount();
    widget = null;
    pendingTheme = null;
    pendingTeaser = null;
  },
};

if (typeof window !== "undefined") {
  const current = window.CrossServiceLink as Stub | undefined;
  // take over only from the loader stub or an empty slot, never from a loaded api
  if (!current || Array.isArray(current.q)) {
    const pending = current?.q ?? [];
    window.CrossServiceLink = api;
    // replay calls made before the bundle loaded, in order
    for (const [method, args] of pending) {
      (api[method] as (...args: unknown[]) => void)(...Array.from(args));
    }
  }
}

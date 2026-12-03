# Cross Service Link

A self-contained embeddable widget for cross-promoting trophy-related services. Displays a floating card with a carousel modal, fully isolated via Shadow DOM.

## How It Works

- Uses a **two-file loading strategy**: stable `loader.js` + content-hashed `widget.[hash].js`
- **Shadow DOM** keeps widget styles isolated from the host page
- **Top layer**: rendered via `popover="manual"` + `showPopover()`, above any host page overlay regardless of `z-index`
- **Persistence**: stores `csl-never-show` in `localStorage` — if set, widget never mounts again
- **Auto-filtering**: hides the current site's own service from the carousel
- **UTM**: every outgoing link gets `utm_source` (current site id, hostname as fallback), `utm_medium=cross-service-link` and `utm_campaign` (`widget` or `teaser`); teaser links also get `utm_content` (`<item id>:<variant id>`)

## Usage

```html
<script src="https://cross-service-link.vercel.app/loader.js"></script>
<script>
  CrossServiceLink.init({
    theme: "light",
    onEvent: ({ type, ...props }) => posthog.capture(type, props),
  });
</script>
```

`loader.js` is loaded without `defer`/`async`: it synchronously creates a stub `window.CrossServiceLink` that queues calls, and the bundle replaces it when loaded. Every method can be called right after `loader.js` runs.

## API

`window.CrossServiceLink` is an object with four methods.

### `init(options?)`

Mounts the widget: the card appears after 1.5s unless `csl-never-show` is set. Repeated calls are ignored.

| Option       | Type                             | Default         |
| ------------ | -------------------------------- | --------------- |
| `theme`      | `"dark" \| "light" \| "inherit"` | `"dark"`        |
| `scrollLock` | `boolean`                        | `true`          |
| `target`     | `string \| HTMLElement`          | `document.body` |
| `onEvent`    | `(event: Event) => void`         | -               |

### `showTeaser(data)`

See [Teaser](#teaser).

### `setTheme(theme)`

Changes the theme of the widget and the teaser. Before `init` the value is remembered and applied at `init`.

### `destroy()`

Removes the widget and the teaser and resets the state, so the next `init` mounts again.

## Events

`onEvent(event)` is called synchronously with an object `{ type, ...fields }`. If the callback throws, the error is logged to the console and the widget keeps working.

| type                      | fields                            | when                                                                                                            |
| ------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `widget_show`             | -                                 | widget card appeared                                                                                            |
| `widget_learn_more_click` | -                                 | button that opens the modal was clicked                                                                         |
| `widget_link_click`       | `item: string`, `link: string`    | link to a site inside the modal was clicked (`item` is the item id, `link` is the item link without UTM params) |
| `widget_close_click`      | -                                 | widget close button was clicked                                                                                 |
| `widget_never_show_click` | -                                 | "Don't show again" was clicked                                                                                  |
| `teaser_show`             | `item: string`, `variant: string` | teaser was shown or re-rendered                                                                                 |
| `teaser_click`            | `item: string`, `variant: string` | teaser CTA was clicked                                                                                          |
| `teaser_close_click`      | `item: string`, `variant: string` | teaser close button was clicked                                                                                 |
| `teaser_never_show_click` | `item: string`, `variant: string` | "Don't show again" was clicked on the teaser                                                                    |

`item` is the item id, `variant` is the teaser variant id.

## Teaser

A personal teaser card shown once the host has loaded a PSN profile. It is rendered in its own shadow root and top layer, bottom-right on desktop and full width at the bottom on screens up to 640px. When it appears, a visible widget is dismissed without writing `csl-never-show`.

```js
CrossServiceLink.showTeaser({
  profile: {
    name: "TrophyHunter",
    level: 412,
    counts: {
      platinum: 87,
      gold: 1200,
      silver: 2600,
      bronze: 9000,
      total: 12887,
    },
  },
  extra: {
    letters: { done: 23, total: 26 },
    activeMonths: 9,
    bestDay: 4,
    completion: 62,
  },
});
```

- `profile`: required, a trophy-scout `Profile` can be passed as is (`name`, `level`, `counts`)
- `extra`: optional host-specific numbers (`letters`, `activeMonths`, `bestDay`, `completion`)
- call it after the full fetch succeeded; it can be called at any time, even before `init` or before the bundle has loaded: the teaser waits for `init`, renders right after it and the regular widget is skipped that time
- calling it again while the teaser is visible with the same `profile.name` is ignored; with a different `profile.name` the teaser is re-rendered with a re-picked variant; if a teaser was already shown today, nothing happens
- variants live in `src/teasers/<item id>.ts` and are registered in `src/teasers/index.ts`; a variant id is unique within its site

### Enabling

`VITE_TEASERS` is a build-time JSON object that maps item ids to booleans, for example `VITE_TEASERS={"afterplat":true}`. A site is enabled only when its key is `true`. A missing variable, invalid JSON, a non-object value or an absent key disables teasers (`showTeaser` does nothing when no site is enabled); unknown ids and sites without a registered teaser file are ignored.

### Frequency

| Key                               | Value                    | Written on                                    |
| --------------------------------- | ------------------------ | --------------------------------------------- |
| `csl-teaser-<item id>-never-show` | `"true"`                 | CTA click or "Don't show again" for that site |
| `csl-teaser-shown-on`             | local date `YYYY-MM-DD`  | any teaser shown (one teaser per day)         |
| `csl-teaser-last`                 | `<item id>:<variant id>` | any teaser shown (not repeated back to back)  |

The close button hides the teaser until the next day.

### Position

The host page controls the position of the widget and the teaser with CSS variables. Values are used as-is (include `env(safe-area-inset-*)` yourself if needed) and `auto` is a valid value. Variables can be set inside any media query.

| Variable           | Desktop default                | Mobile (<= 640px) default                  |
| ------------------ | ------------------------------ | ------------------------------------------ |
| `--csl-top`        | widget `1.5rem`, teaser `auto` | `auto`                                     |
| `--csl-right`      | `1.5rem`                       | `max(0.5rem, env(safe-area-inset-right))`  |
| `--csl-bottom`     | widget `auto`, teaser `1.5rem` | `max(0.5rem, env(safe-area-inset-bottom))` |
| `--csl-left`       | `auto`                         | `max(0.5rem, env(safe-area-inset-left))`   |
| `--csl-width`      | `20rem`                        | `auto`                                     |
| `--csl-max-height` | `calc(100dvh - 3rem)`          | `calc(100dvh - 1rem)`                      |

Scope the variables with selectors on the host elements:

- `:root` - both the widget and the teaser
- `#csl-widget-host` - the widget only
- `#csl-teaser-host` - the teaser only

When moving a card to the opposite edge, set the other edge to `auto`, otherwise the card stretches between both.

```css
/* widget and teaser at the top on mobile, above a bottom nav */
@media (max-width: 640px) {
  :root {
    --csl-top: 4rem;
    --csl-bottom: auto;
  }
}
```

Move only the teaser up:

```css
#csl-teaser-host {
  --csl-bottom: 5rem;
}
```

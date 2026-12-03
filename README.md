# Cross Service Link

A self-contained embeddable widget for cross-promoting trophy-related services. Displays a floating card with a carousel modal, fully isolated via Shadow DOM.

## How It Works

- Uses a **two-file loading strategy**: stable `loader.js` + content-hashed `widget.[hash].js`
- **Shadow DOM** keeps widget styles isolated from the host page
- **Top layer**: rendered via `popover="manual"` + `showPopover()`, above any host page overlay regardless of `z-index`
- **Persistence**: stores `csl-never-show` in `localStorage` — if set, widget never mounts again
- **Auto-filtering**: hides the current site's own service from the carousel

## Usage

```html
<script src="https://cross-service-link.vercel.app/loader.js" defer></script>
<script>
  document.addEventListener(
    "cross-service-link:ready",
    () => {
      const widget = new window.CrossServiceLink({
        target: "#app",
        onEvent: ({ type, ...props }) => posthog.capture(type, props),
      });
      widget.mount();
    },
    { once: true },
  );
</script>
```

## Events

`onEvent(event)` is called synchronously with an object `{ type, ...fields }`. If the callback throws, the error is logged to the console and the widget keeps working.

| type                      | fields                         | when                                                                                                            |
| ------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `widget_show`             | -                              | widget card appeared                                                                                            |
| `widget_learn_more_click` | -                              | button that opens the modal was clicked                                                                         |
| `widget_link_click`       | `item: string`, `link: string` | link to a site inside the modal was clicked (`item` is the item id, `link` is the item link without UTM params) |
| `widget_close_click`      | -                              | widget close button was clicked                                                                                 |
| `widget_never_show_click` | -                              | "Don't show again" was clicked                                                                                  |

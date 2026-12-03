declare global {
  namespace CrossServiceLink {
    interface Item {
      id: string;
      title: string;
      short_title: string;
      description: string;
      link: string;
      image_url: string;
      image_background: string;
      spotlight: Spotlight | null;
    }

    interface Spotlight {
      added_at: string;
      duration: number; // days
    }

    type Event =
      | { type: "widget_show" }
      | { type: "widget_learn_more_click" }
      | { type: "widget_link_click"; item: string; link: string }
      | { type: "widget_close_click" }
      | { type: "widget_never_show_click" };

    type EventType = Event["type"];

    type Theme = "dark" | "light" | "inherit";

    interface ModalOptions {
      root: ShadowRoot;
      onEvent?: (event: Event) => void;
      scrollLock?: boolean;
    }

    interface Options extends Pick<ModalOptions, "scrollLock" | "onEvent"> {
      target: string | HTMLElement;
      theme?: Theme;
    }

    interface Instance {
      mount: (onMounted?: () => void) => Promise<void>;
      unmount: () => Promise<void>;
      setTheme: (theme: Theme) => void;
    }

    type Constructor = new (options: Options) => Instance;
  }

  interface Window {
    CrossServiceLink: CrossServiceLink.Constructor;
  }
}

export {};

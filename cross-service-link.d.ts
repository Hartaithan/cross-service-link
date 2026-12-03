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

    interface TrophyCounts {
      platinum: number;
      gold: number;
      silver: number;
      bronze: number;
      total: number;
    }

    // structural subset of trophy-scout Profile, host passes its profile as is
    interface Profile {
      name: string;
      level: number;
      counts: TrophyCounts;
    }

    interface LettersProgress {
      done: number;
      total: number;
    }

    interface TeaserExtra {
      letters?: LettersProgress;
      activeMonths?: number;
      bestDay?: number;
      completion?: number;
    }

    interface TeaserData {
      profile: Profile;
      extra?: TeaserExtra;
    }

    interface TeaserContent {
      id: string;
      title: string;
      subtitle: string;
      cta: string;
      path: string;
    }

    type TeaserVariant = (data: TeaserData) => TeaserContent | null;

    type Theme = "dark" | "light" | "inherit";

    interface TeaserEventFields {
      item: string;
      variant: string;
    }

    type TeaserEvents =
      | ({ type: "teaser_show" } & TeaserEventFields)
      | ({ type: "teaser_click" } & TeaserEventFields)
      | ({ type: "teaser_close_click" } & TeaserEventFields)
      | ({ type: "teaser_never_show_click" } & TeaserEventFields);

    type Event =
      | { type: "widget_show" }
      | { type: "widget_learn_more_click" }
      | { type: "widget_link_click"; item: string; link: string }
      | { type: "widget_close_click" }
      | { type: "widget_never_show_click" }
      | TeaserEvents;

    type EventType = Event["type"];

    interface Options {
      theme?: Theme;
      scrollLock?: boolean;
      target?: string | HTMLElement;
      onEvent?: (event: Event) => void;
    }

    interface Api {
      init: (options?: Options) => void;
      showTeaser: (data: TeaserData) => void;
      setTheme: (theme: Theme) => void;
      destroy: () => void;
    }
  }

  interface Window {
    CrossServiceLink?: CrossServiceLink.Api;
  }
}

export {};

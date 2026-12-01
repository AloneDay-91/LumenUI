import { IS_DEV_MODE } from "@/lib/site-mode";

export type DocsNavItem = {
  name: string;
  href: string;
  keywords?: string;
};

export type DocsNavSection = {
  title: string;
  href?: string;
  items: DocsNavItem[];
};

const component = (name: string, slug: string): DocsNavItem => ({
  name,
  href: `/docs/components/${slug}`,
});

export const componentGroups: DocsNavSection[] = [
  {
    title: "Actions",
    href: "/docs/components#actions",
    items: [
      component("Button", "button"),
      component("Button Group", "button-group"),
      component("Copy Button", "copy-button"),
      component("Split Button", "split-button"),
      component("Toggle", "toggle"),
      component("Toggle Group", "toggle-group"),
      component("Toolbar", "toolbar"),
    ],
  },
  {
    title: "Forms",
    href: "/docs/components#forms",
    items: [
      component("Autocomplete", "autocomplete"),
      component("Calendar", "calendar"),
      component("Checkbox", "checkbox"),
      component("Checkbox Group", "checkbox-group"),
      component("Combobox", "combobox"),
      component("Field", "field"),
      component("Fieldset", "fieldset"),
      component("Form", "form"),
      component("Input", "input"),
      component("Input Group", "input-group"),
      component("Label", "label"),
      component("Number Field", "number-field"),
      component("OTP Field", "otp-field"),
      component("Radio Group", "radio-group"),
      component("Search Input", "search-input"),
      component("Select", "select"),
      component("Slider", "slider"),
      component("Switch", "switch"),
      component("Textarea", "textarea"),
    ],
  },
  {
    title: "Overlays",
    href: "/docs/components#overlays",
    items: [
      component("Alert Dialog", "alert-dialog"),
      component("Command", "command"),
      component("Context Menu", "context-menu"),
      component("Dialog", "dialog"),
      component("Drawer", "drawer"),
      component("Menu", "menu"),
      component("Menubar", "menubar"),
      component("Popover", "popover"),
      component("Preview Card", "preview-card"),
      component("Toast", "toast"),
      component("Tooltip", "tooltip"),
    ],
  },
  {
    title: "Navigation",
    href: "/docs/components#navigation",
    items: [
      component("Accordion", "accordion"),
      component("Breadcrumb", "breadcrumb"),
      component("Collapsible", "collapsible"),
      component("Navigation Menu", "navigation-menu"),
      component("Pagination", "pagination"),
      component("Sidebar", "sidebar"),
      component("Stepper", "stepper"),
      component("Tabs", "tabs"),
    ],
  },
  {
    title: "Status",
    href: "/docs/components#status",
    items: [
      component("Alert", "alert"),
      component("Badge", "badge"),
      component("Banner", "banner"),
      component("Callout", "callout"),
      component("Empty", "empty"),
      component("Meter", "meter"),
      component("Progress", "progress"),
      component("Rating", "rating"),
      component("Skeleton", "skeleton"),
      component("Spinner", "spinner"),
    ],
  },
  {
    title: "Data",
    href: "/docs/components#data",
    items: [
      component("Aspect Ratio", "aspect-ratio"),
      component("Avatar", "avatar"),
      component("Avatar Group", "avatar-group"),
      component("Card", "card"),
      component("Code Block", "code-block"),
      component("Data List", "data-list"),
      component("Item", "item"),
      component("Kbd", "kbd"),
      component("Scroll Area", "scroll-area"),
      component("Separator", "separator"),
      component("Stat", "stat"),
      component("Table", "table"),
      component("Theme Toggle", "theme-toggle"),
      component("Typography", "typography"),
    ],
  },
  {
    title: "Layout",
    href: "/docs/components#layout",
    items: [
      component("Container", "container"),
      component("Resizable", "resizable"),
      component("Stack", "stack"),
      component("Visually Hidden", "visually-hidden"),
    ],
  },
];

/** Higher-level composed / non-primitive components shown in the Extended sidebar tab. */
export const extendedComponentGroups: DocsNavSection[] = [
  {
    title: "Forms & Inputs",
    href: "/docs/extended#forms-inputs",
    items: [
      component("Attachment", "attachment"),
      component("Color Picker", "color-picker"),
      component("Credit Card Input", "credit-card-input"),
      component("Cron Picker", "cron-picker"),
      component("Currency Input", "currency-input"),
      component("Date Picker", "date-picker"),
      component("Date Range Picker", "date-range-picker"),
      component("Emoji Picker", "emoji-picker"),
      component("File Upload", "file-upload"),
      component("Image Cropper", "image-cropper"),
      component("Inline Edit", "inline-edit"),
      component("Key Value Editor", "key-value-editor"),
      component("Mention Input", "mention-input"),
      component("Multi Select", "multi-select"),
      component("Password Input", "password-input"),
      component("Phone Input", "phone-input"),
      component("Signature Pad", "signature-pad"),
      component("Tag Input", "tag-input"),
      component("Time Picker", "time-picker"),
      component("Tree Select", "tree-select"),
      component("Voice Input", "voice-input"),
    ],
  },
  {
    title: "Data & Visualization",
    href: "/docs/extended#data-visualization",
    items: [
      component("Bar List", "bar-list"),
      component("Chart", "chart"),
      component("Data Table", "data-table"),
      component("Diff Viewer", "diff-viewer"),
      component("Event Calendar", "event-calendar"),
      component("Filter Bar", "filter-bar"),
      component("Gantt", "gantt"),
      component("Gauge", "gauge"),
      component("Heatmap", "heatmap"),
      component("Number Ticker", "number-ticker"),
      component("Relative Time", "relative-time"),
      component("Sparkline", "sparkline"),
      component("Timeline", "timeline"),
      component("Tree Table", "tree-table"),
      component("Tree View", "tree-view"),
      component("Uptime Bar", "uptime-bar"),
      component("Virtual List", "virtual-list"),
    ],
  },
  {
    title: "Media & Content",
    href: "/docs/extended#media-content",
    items: [
      component("Audio Player", "audio-player"),
      component("Carousel", "carousel"),
      component("Comparison Slider", "comparison-slider"),
      component("Image Gallery", "image-gallery"),
      component("Lightbox", "lightbox"),
      component("Markdown", "markdown"),
      component("Video", "video"),
    ],
  },
  {
    title: "Workflow & SaaS",
    href: "/docs/extended#workflow-saas",
    items: [
      component("Activity Feed", "activity-feed"),
      component("API Key Field", "api-key-field"),
      component("Comment Thread", "comment-thread"),
      component("Kanban", "kanban"),
      component("Keyboard Shortcuts Dialog", "keyboard-shortcuts-dialog"),
      component("Notification Center", "notification-center"),
      component("Onboarding Checklist", "onboarding-checklist"),
      component("Selection Bar", "selection-bar"),
      component("Sortable List", "sortable-list"),
      component("Tour", "tour"),
      component("Transfer List", "transfer-list"),
      component("Usage Meter", "usage-meter"),
    ],
  },
  {
    title: "Navigation & Utilities",
    href: "/docs/extended#navigation-utilities",
    items: [
      component("Dock", "dock"),
      component("Marquee", "marquee"),
      component("Masonry", "masonry"),
      component("QR Code", "qr-code"),
    ],
  },
  {
    title: "AI",
    href: "/docs/ai",
    items: [
      // The thread first, then the steps an agent takes, then what it hands back.
      component("Chat", "chat"),
      component("Message", "message"),
      component("Message Scroller", "message-scroller"),
      component("Prompt Input", "prompt-input"),
      component("Trace", "trace"),
      component("Reasoning", "reasoning"),
      component("Tool", "tool"),
      component("Chain of Thought", "chain-of-thought"),
      component("Plan", "plan"),
      component("Task", "task"),
      component("Queue", "queue"),
      component("Subagent", "subagent"),
      component("Confirmation", "confirmation"),
      component("Terminal", "terminal"),
      component("Stack Trace", "stack-trace"),
      component("Test Results", "test-results"),
      component("File Tree", "file-tree"),
      component("Sources", "sources"),
      component("Inline Citation", "inline-citation"),
      component("Suggestion", "suggestion"),
      component("Checkpoint", "checkpoint"),
      component("Context", "context"),
      component("Model Selector", "model-selector"),
    ],
  },
];

export const extendedDocsSections: DocsNavSection[] = [
  {
    title: "Extended",
    items: [
      {
        name: "Overview",
        href: "/docs/extended",
        keywords: "extended composed non-primitive advanced saas",
      },
    ],
  },
  ...extendedComponentGroups,
];

const extendedHrefs = new Set(
  extendedDocsSections.flatMap((section) => section.items.map((item) => item.href)),
);

export function isExtendedDocsPath(pathname: string) {
  return extendedHrefs.has(pathname);
}

export const componentItems = [
  ...componentGroups,
  ...extendedComponentGroups,
].flatMap((group) => group.items);

export const docsSections: DocsNavSection[] = [
  {
    title: "Getting started",
    items: [
      // Reading order: what it is, install, then pick components. Frameworks has its own section.
      { name: "Introduction", href: "/docs" },
      { name: "Installation", href: "/docs/installation" },
      { name: "Components", href: "/docs/components" },
      {
        name: "Extended components",
        href: "/docs/extended",
        keywords: "extended composed non-primitive advanced saas gantt cron qr",
      },
      {
        name: "Choose a component",
        href: "/docs/choose",
        keywords:
          "which picker select combobox autocomplete command menu context menubar dialog drawer tooltip toast alert callout",
      },
      {
        name: "From shadcn",
        href: "/docs/shadcn",
        keywords:
          "shadcn ui migration dropdown menu sheet hover card sonner input otp rename map",
      },
      {
        name: "AI patterns",
        href: "/docs/ai",
        keywords: "ai agent chat message reasoning tool trace plan task llm assistant elements",
      },
      { name: "LLMs", href: "/docs/llms" },
      {
        name: "MCP Server",
        href: "/docs/mcp",
        keywords: "mcp model context protocol cursor claude code antigravity vscode windsurf remote stdio",
      },
      { name: "Changelog", href: "/docs/changelog" },
    ],
  },
  {
    title: "Frameworks",
    href: "/docs/frameworks",
    items: [
      { name: "Overview", href: "/docs/frameworks", keywords: "framework frameworks setup stack" },
      { name: "Next.js", href: "/docs/frameworks/nextjs", keywords: "next nextjs app router pages" },
      { name: "Vite", href: "/docs/frameworks/vite", keywords: "vite react spa" },
      { name: "React Router", href: "/docs/frameworks/react-router", keywords: "remix react router framework mode" },
      { name: "Astro", href: "/docs/frameworks/astro", keywords: "astro react islands" },
      { name: "TanStack Start", href: "/docs/frameworks/tanstack-start", keywords: "tanstack start router" },
      { name: "Vue", href: "/docs/vue", keywords: "vue vuejs vue.js reka sfc differences" },
      { name: "Vite + Vue", href: "/docs/frameworks/vue-vite", keywords: "vue vite create-vue" },
      { name: "Nuxt", href: "/docs/frameworks/nuxt", keywords: "nuxt vue ssr" },
      { name: "Laravel + Inertia", href: "/docs/frameworks/laravel", keywords: "laravel inertia php vue starter kit" },
      { name: "Astro + Vue", href: "/docs/frameworks/astro-vue", keywords: "astro vue islands" },
    ],
  },
  {
    title: "Foundations",
    items: [
      { name: "Styles", href: "/docs/styles" },
      {
        name: "Accessibility",
        href: "/docs/accessibility",
        keywords: "a11y keyboard focus label aria screen reader base ui",
      },
      {
        name: "Shaders",
        href: "/shaders",
        keywords: "shaders webgl glsl gradient grainient dither halftone ascii studio",
      },
      { name: "Customize", href: "/customize" },
    ],
  },
  {
    title: "Utilities",
    items: [
      {
        name: "scroll-fade",
        href: "/docs/utils/scroll-fade",
        keywords: "scroll fade mask edge overflow gradient scroller utility",
      },
      {
        name: "shimmer",
        href: "/docs/utils/shimmer",
        keywords: "shimmer loading text sweep thinking generating utility",
      },
    ],
  },
  {
    title: "Recipes",
    items: [
      {
        name: "Form",
        href: "/docs/recipes/form",
        keywords: "recipe form field error submit validation",
      },
      {
        name: "Settings",
        href: "/docs/recipes/settings",
        keywords: "recipe settings card data list switch badge",
      },
    ],
  },
  {
    title: "Pro",
    items: [
      {
        name: IS_DEV_MODE ? "Blocks" : "Pro blocks",
        href: "/blocks",
        keywords: IS_DEV_MODE
          ? "blocks sections free mit"
          : "pro blocks commercial license pricing premium",
      },
    ],
  },
  ...componentGroups,
];

export const allDocsSections: DocsNavSection[] = [
  ...docsSections,
  ...extendedComponentGroups,
];

export const docsNav = allDocsSections.flatMap((section) => section.items);

export function isNavActive(pathname: string, href: string) {
  return pathname === href;
}

export function getDocsLocation(pathname: string) {
  for (const section of allDocsSections) {
    if (section.href === pathname) {
      return {
        section,
        item: { name: section.title, href: section.href },
      };
    }

    const item = section.items.find((entry) => entry.href === pathname);
    if (item) {
      return { section, item };
    }
  }

  return undefined;
}

export function getAdjacentDocs(pathname: string) {
  const index = docsNav.findIndex((item) => item.href === pathname);
  if (index === -1) {
    return { prev: undefined, next: undefined };
  }

  return {
    prev: index > 0 ? docsNav[index - 1] : undefined,
    next: index < docsNav.length - 1 ? docsNav[index + 1] : undefined,
  };
}

export { SITE_VERSION as docsVersion, formatDocsVersion } from "@/lib/site";

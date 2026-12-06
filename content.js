// Remove YouTube Suggestions (Unpaywalled) - Content Script
// Runs at document_start to prevent flash of recommendations and handles YouTube SPA navigation.

const STORAGE_KEY = "rys_free_settings";

const DEFAULT_SETTINGS = {
  enabled: true,

  // Homepage & Feed
  hideHomeFeed: true,
  hideHomeChips: true,
  hideShorts: true,
  redirectShorts: true,
  homeRedirect: "none", // "none" | "subscriptions" | "watch_later" | "library"

  // Watch Page & Player
  hideSidebar: true,
  hideEndscreen: true,
  hideComments: false,
  hideCommentReplies: false,
  hideLiveChat: false,
  disableAutoplay: true,
  disableAmbient: false,
  autoTheater: false,
  skipAds: true,

  // Video Action & Channel Buttons
  hideSubscribe: false,
  hideLikeDislike: false,
  hideShare: false,
  hideDownload: false,
  hideAskGemini: false,
  hideThreeDots: false,
  hideCreateButton: false,
  hideVoiceSearch: false,
  hideDescription: false,
  hideLiveChatReplay: false,
  hideJoinButton: false,

  // Navigation, Search & Visuals
  hideSearchSuggestions: true,
  hideExtraSearch: true,
  hideLeftNav: false,
  hideNotifications: false,
  thumbnailMode: "normal", // "normal" | "blur" | "hide"
  grayscale: false,
};

let settings = { ...DEFAULT_SETTINGS };
let styleEl = null;
let observer = null;
let lastUrl = location.href;

function isActive() {
  return Boolean(settings.enabled);
}

function buildCSS() {
  if (!isActive()) return "";

  const rules = [];

  if (settings.hideHomeFeed) {
    rules.push(`
      ytd-browse[page-subtype="home"] ytd-rich-grid-renderer,
      ytd-browse[page-subtype="home"] #contents.ytd-rich-grid-renderer,
      ytd-browse[page-subtype="home"] ytd-two-column-browse-results-renderer #primary {
        display: none !important;
      }
    `);
  }

  if (settings.hideHomeChips) {
    rules.push(`
      ytd-browse[page-subtype="home"] #chips-wrapper,
      ytd-browse[page-subtype="home"] yt-chip-cloud-renderer,
      ytd-feed-filter-chip-bar-renderer {
        display: none !important;
      }
    `);
  }

  if (settings.hideShorts) {
    rules.push(`
      ytd-rich-shelf-renderer[is-shorts],
      ytd-reel-shelf-renderer,
      grid-shelf-view-model,
      ytd-guide-entry-renderer a[title="Shorts"],
      ytd-mini-guide-entry-renderer[aria-label="Shorts"],
      yt-chip-cloud-chip-renderer[chip-style="STYLE_DEFAULT"]:has(yt-formatted-string[title="Shorts"]),
      ytd-video-renderer:has(a[href^="/shorts/"]),
      ytd-grid-video-renderer:has(a[href^="/shorts/"]),
      ytd-rich-item-renderer:has(a[href^="/shorts/"]) {
        display: none !important;
      }
    `);
  }

  if (settings.hideSidebar) {
    rules.push(`
      #related,
      ytd-watch-next-secondary-results-renderer,
      #secondary-inner > #related {
        display: none !important;
      }
      ytd-watch-flexy[flexy] #primary.ytd-watch-flexy {
        max-width: 100% !important;
      }
    `);
  }

  if (settings.hideEndscreen) {
    rules.push(`
      .ytp-endscreen-content,
      .html5-endscreen,
      .ytp-ce-element,
      .ytp-autonext-endscreen,
      .ytp-videowall-still {
        display: none !important;
      }
    `);
  }

  if (settings.hideComments) {
    rules.push(`
      #comments,
      ytd-comments#comments {
        display: none !important;
      }
    `);
  } else if (settings.hideCommentReplies) {
    rules.push(`
      #replies,
      ytd-comment-replies-renderer {
        display: none !important;
      }
    `);
  }

  if (settings.hideLiveChat) {
    rules.push(`
      #chat,
      #chat-container,
      ytd-live-chat-frame {
        display: none !important;
      }
    `);
  }

  if (settings.hideLiveChatReplay) {
    rules.push(`
      ytd-live-chat-frame,
      #chat-container,
      #chat,
      ytd-watch-metadata button[aria-label*="chat replay" i],
      yt-button-view-model:has(button[aria-label*="chat replay" i]),
      #teaser-carousel {
        display: none !important;
      }
    `);
  }

  if (settings.hideDescription) {
    rules.push(`
      ytd-watch-metadata #description,
      #description-inline-expander,
      #bottom-row #description,
      #meta-contents #description {
        display: none !important;
      }
    `);
  }

  if (settings.hideJoinButton) {
    rules.push(`
      #sponsor-button,
      ytd-sponsor-button-renderer,
      button[aria-label="Join this channel"],
      yt-button-view-model:has(button[aria-label="Join this channel"]),
      ytd-watch-metadata button[aria-label*="Join" i],
      ytd-watch-metadata yt-button-view-model:has(button[aria-label*="Join" i]) {
        display: none !important;
      }
    `);
  }

  if (settings.disableAmbient) {
    rules.push(`
      #cinematics,
      #cinematics-container {
        display: none !important;
      }
    `);
  }

  // Video Action & Channel Buttons
  if (settings.hideSubscribe) {
    rules.push(`
      #subscribe-button,
      ytd-subscribe-button-renderer,
      yt-subscribe-button-view-model {
        display: none !important;
      }
    `);
  }

  if (settings.hideLikeDislike) {
    rules.push(`
      segmented-like-dislike-button-view-model,
      ytd-segmented-like-dislike-button-renderer,
      like-button-view-model,
      dislike-button-view-model,
      ytd-toggle-button-renderer:has(button[aria-label*="like this video"]),
      ytd-toggle-button-renderer:has(button[aria-label*="Dislike this video"]) {
        display: none !important;
      }
    `);
  }

  if (settings.hideShare) {
    rules.push(`
      ytd-watch-metadata yt-button-view-model:has(button[aria-label="Share"]),
      ytd-watch-metadata ytd-button-renderer:has(button[aria-label="Share"]),
      #actions button[aria-label="Share"],
      #top-level-buttons-computed yt-button-view-model:has(button[aria-label="Share"]) {
        display: none !important;
      }
    `);
  }

  if (settings.hideDownload) {
    rules.push(`
      ytd-download-button-renderer,
      ytd-watch-metadata yt-button-view-model:has(button[aria-label="Download"]),
      #actions button[aria-label="Download"] {
        display: none !important;
      }
    `);
  }

  if (settings.hideAskGemini) {
    rules.push(`
      ytd-watch-metadata yt-button-view-model:has(button[aria-label*="Ask"]),
      ytd-watch-metadata button[aria-label*="Ask"],
      #actions yt-button-view-model:has(button[aria-label*="Ask"]),
      #actions button[aria-label*="Ask"],
      yt-button-view-model:has(button[aria-label*="Gemini"]),
      button[aria-label*="Gemini"] {
        display: none !important;
      }
    `);
  }

  if (settings.hideThreeDots) {
    rules.push(`
      ytd-watch-metadata ytd-menu-renderer #button-shape,
      ytd-watch-metadata ytd-menu-renderer button[aria-label="More actions"],
      #actions ytd-menu-renderer #button-shape,
      #actions ytd-menu-renderer yt-button-shape,
      ytd-menu-renderer button[aria-label="Action menu"],
      ytd-menu-renderer button[aria-label="More actions"],
      ytd-menu-renderer #button.ytd-menu-renderer {
        display: none !important;
      }
    `);
  }

  if (settings.hideSearchSuggestions) {
    rules.push(`
      .sbdd_b,
      .sbsb_a,
      .ytSearchboxComponentSuggestionsContainer,
      tp-yt-iron-dropdown .ytSearchboxComponentSuggestionsContainer {
        display: none !important;
      }
    `);
  }

  if (settings.hideExtraSearch) {
    rules.push(`
      ytd-search ytd-shelf-renderer,
      ytd-search ytd-horizontal-card-list-renderer {
        display: none !important;
      }
    `);
  }

  if (settings.hideLeftNav) {
    rules.push(`
      #guide,
      tp-yt-app-drawer#guide,
      ytd-mini-guide-renderer,
      #guide-button {
        display: none !important;
      }
      ytd-app[mini-guide-visible] ytd-page-manager.ytd-app {
        margin-left: 0 !important;
      }
    `);
  }

  if (settings.hideNotifications) {
    rules.push(`
      ytd-notification-topbar-button-renderer {
        display: none !important;
      }
    `);
  }

  if (settings.hideCreateButton) {
    rules.push(`
      ytd-topbar-menu-button-renderer:has(button[aria-label="Create"]),
      ytd-button-renderer:has(button[aria-label="Create"]),
      #buttons button[aria-label="Create"] {
        display: none !important;
      }
    `);
  }

  if (settings.hideVoiceSearch) {
    rules.push(`
      #voice-search-button,
      ytd-button-renderer#voice-search-button,
      button[aria-label="Search with your voice"] {
        display: none !important;
      }
    `);
  }

  if (settings.thumbnailMode === "hide") {
    rules.push(`
      ytd-thumbnail img,
      yt-thumbnail-view-model img,
      .ytp-videowall-still-image {
        opacity: 0 !important;
        visibility: hidden !important;
      }
    `);
  } else if (settings.thumbnailMode === "blur") {
    rules.push(`
      ytd-thumbnail img,
      yt-thumbnail-view-model img {
        filter: blur(14px) !important;
        transition: filter 0.2s ease !important;
      }
      ytd-thumbnail:hover img,
      yt-thumbnail-view-model:hover img {
        filter: blur(0px) !important;
      }
    `);
  }

  if (settings.grayscale) {
    rules.push(`
      html {
        filter: grayscale(100%) !important;
      }
    `);
  }

  return rules.join("\n");
}

function injectStyles() {
  const css = buildCSS();
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "rys-free-styles";
    (document.head || document.documentElement).appendChild(styleEl);
  }
  if (styleEl.textContent !== css) {
    styleEl.textContent = css;
  }
}

function handleRedirects() {
  if (!isActive()) return;
  const path = location.pathname;

  if (settings.redirectShorts && path.startsWith("/shorts/")) {
    const videoId = path.split("/shorts/")[1]?.split(/[/?#]/)[0];
    if (videoId) {
      location.replace(`https://www.youtube.com/watch?v=${videoId}`);
      return;
    }
  }

  if (path === "/" && settings.homeRedirect && settings.homeRedirect !== "none") {
    const map = {
      subscriptions: "/feed/subscriptions",
      watch_later: "/playlist?list=WL",
      library: "/feed/library",
    };
    const target = map[settings.homeRedirect];
    if (target) {
      location.replace(`https://www.youtube.com${target}`);
    }
  }
}

function applyPlayerTweaks() {
  if (!isActive()) return;

  if (settings.disableAutoplay) {
    const autoBtn = document.querySelector(".ytp-autonext-checkbox, button[data-tooltip-target-id='ytp-autonext-button']");
    if (autoBtn && autoBtn.getAttribute("aria-checked") === "true") {
      autoBtn.click();
    }
  }

  if (settings.autoTheater && location.pathname === "/watch") {
    const flexy = document.querySelector("ytd-watch-flexy");
    const sizeBtn = document.querySelector(".ytp-size-button");
    if (flexy && !flexy.hasAttribute("theater") && sizeBtn) {
      sizeBtn.click();
    }
  }

  if (settings.skipAds) {
    const skipBtn = document.querySelector(
      ".ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button"
    );
    if (skipBtn) skipBtn.click();

    const closeOverlay = document.querySelector(".ytp-ad-overlay-close-button");
    if (closeOverlay) closeOverlay.click();
  }
}

function startObserver() {
  if (observer) return;
  observer = new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      handleRedirects();
    }
    injectStyles();
    applyPlayerTweaks();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

async function init() {
  try {
    const data = await chrome.storage.local.get([STORAGE_KEY]);
    if (data[STORAGE_KEY]) {
      settings = { ...DEFAULT_SETTINGS, ...data[STORAGE_KEY] };
    }
  } catch (e) {
    // Fallback to defaults
  }

  handleRedirects();
  injectStyles();
  startObserver();

  window.addEventListener("yt-navigate-finish", () => {
    handleRedirects();
    injectStyles();
    setTimeout(applyPlayerTweaks, 400);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[STORAGE_KEY]) {
      settings = { ...DEFAULT_SETTINGS, ...changes[STORAGE_KEY].newValue };
      handleRedirects();
      injectStyles();
      applyPlayerTweaks();
    }
  });
}

init();

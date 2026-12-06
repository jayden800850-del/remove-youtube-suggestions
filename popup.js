const STORAGE_KEY = "rys_free_settings";

const DEFAULT_SETTINGS = {
  enabled: true,
  hideHomeFeed: true,
  hideHomeChips: true,
  hideShorts: true,
  redirectShorts: true,
  homeRedirect: "none",
  hideSidebar: true,
  hideEndscreen: true,
  hideComments: false,
  hideCommentReplies: false,
  hideLiveChat: false,
  disableAutoplay: true,
  disableAmbient: false,
  autoTheater: false,
  skipAds: true,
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
  hideSearchSuggestions: true,
  hideExtraSearch: true,
  hideLeftNav: false,
  hideNotifications: false,
  thumbnailMode: "normal",
  grayscale: false,
};

let settings = { ...DEFAULT_SETTINGS };
const enabledCheckbox = document.getElementById("enabled");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const tabsBar = document.getElementById("tabsBar");
const controlsContainer = document.getElementById("controlsContainer");
const emptySearch = document.getElementById("emptySearch");

function syncUI() {
  enabledCheckbox.checked = Boolean(settings.enabled);
  document.querySelectorAll("[data-key]").forEach((el) => {
    const key = el.dataset.key;
    if (el.type === "checkbox") {
      el.checked = Boolean(settings[key]);
    } else {
      el.value = settings[key] ?? "";
    }
  });
}

async function saveSettings() {
  await chrome.storage.local.set({ [STORAGE_KEY]: settings });
}

function applySearchFilter() {
  const query = searchInput.value.trim().toLowerCase();
  const rows = document.querySelectorAll(".panel .row");

  if (!query) {
    clearSearchBtn.classList.add("hidden");
    tabsBar.classList.remove("hidden");
    controlsContainer.classList.remove("searching");
    emptySearch.classList.add("hidden");
    rows.forEach((r) => r.classList.remove("hidden"));
    return;
  }

  clearSearchBtn.classList.remove("hidden");
  tabsBar.classList.add("hidden");
  controlsContainer.classList.add("searching");

  let matches = 0;
  rows.forEach((row) => {
    const text = row.querySelector("span")?.textContent.toLowerCase() || "";
    if (text.includes(query)) {
      row.classList.remove("hidden");
      matches += 1;
    } else {
      row.classList.add("hidden");
    }
  });

  if (matches === 0) {
    emptySearch.classList.remove("hidden");
  } else {
    emptySearch.classList.add("hidden");
  }
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector(`[data-panel="${tab.dataset.tab}"]`).classList.add("active");
  });
});

searchInput.addEventListener("input", applySearchFilter);

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  applySearchFilter();
  searchInput.focus();
});

enabledCheckbox.addEventListener("change", async () => {
  settings.enabled = enabledCheckbox.checked;
  await saveSettings();
});

document.querySelectorAll("[data-key]").forEach((el) => {
  el.addEventListener("change", async () => {
    const key = el.dataset.key;
    settings[key] = el.type === "checkbox" ? el.checked : el.value;
    await saveSettings();
  });
});

(async function init() {
  const data = await chrome.storage.local.get([STORAGE_KEY]);
  if (data[STORAGE_KEY]) {
    settings = { ...DEFAULT_SETTINGS, ...data[STORAGE_KEY] };
  }
  syncUI();
})();

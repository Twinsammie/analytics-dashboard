// tiny helper to persist settings to localStorage for the demo app

const KEY = "app_settings_v1";

export const defaultSettings = {
  theme: "system", // "light" | "dark" | "system"
  displayName: "Ayoola",
  email: "ayoola@example.com",
  notifications: {
    email: true,
    push: true,
  },
  language: "en",
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaultSettings };
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch (e) {
    console.warn("loadSettings failed", e);
    return { ...defaultSettings };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn("saveSettings failed", e);
  }
}

export function clearSettings() {
  try {
    localStorage.removeItem(KEY);
  } catch (e) {
    console.warn("clearSettings failed", e);
  }
}

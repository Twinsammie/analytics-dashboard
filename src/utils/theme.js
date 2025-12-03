// small helper to apply theme across the app
export function applyTheme(theme) {
  try {
    const preferDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (theme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      // system
      if (preferDark) document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
    }
  } catch (e) {
    // noop in SSR or weird environments
    // eslint-disable-next-line no-console
    console.warn("applyTheme failed", e);
  }
}

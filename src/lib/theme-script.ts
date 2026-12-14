export const THEME_STORAGE_KEY = "theme";

/** Dark is the default: the server renders <html class="dark">. */
export const DEFAULT_THEME = "dark";

/**
 * Runs in <head> before first paint, so a visitor who chose light never sees a dark flash.
 * Kept in its own module because the server layout imports it.
 */
export const themeInitScript = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light")document.documentElement.classList.remove("dark")}catch(e){}`;

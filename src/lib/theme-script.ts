export const THEME_STORAGE_KEY = "theme";

/**
 * Runs in <head> before first paint, so a stored dark theme never flashes light.
 * Kept in its own module because the server layout imports it.
 */
export const themeInitScript = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

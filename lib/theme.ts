export const THEME_KEY = "fundora-theme";
export type Theme = "dark" | "light";

/** Runs before first paint (inlined in <head>): follows the saved choice, else
 *  the device setting. Avoids a flash of the wrong theme. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="dark"&&t!=="light"){t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="dark"}})()`;

// Light / dark theme. The visitor's choice is kept in this browser only; with no
// choice the device setting decides (and follows it when it changes).
// THEME_SCRIPT runs in <head> before the first paint, so there is no flash.
export const THEME_KEY = "at-theme";
export type Theme = "light" | "dark";

export const THEME_SCRIPT = `(function(){try{var d=document.documentElement,v=null;try{v=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}var m=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)");var t=v==="light"||v==="dark"?v:(m&&m.matches?"dark":"light");d.setAttribute("data-theme",t);if(m&&m.addEventListener){m.addEventListener("change",function(e){var s=null;try{s=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(x){}if(s!=="light"&&s!=="dark"){d.setAttribute("data-theme",e.matches?"dark":"light")}})}}catch(e){}})();`;

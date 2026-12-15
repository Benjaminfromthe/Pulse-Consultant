/**
 * Blocking theme bootstrap.
 *
 * Runs in <head> before first paint so the correct `data-theme` is on <html>
 * when styles are applied — reloads never flash the light palette in dark
 * mode. Kept as a plain string because it must execute before React.
 */
export const THEME_STORAGE_KEY = 'pulse-theme'

export const themeInitScript = `(function(){try{var k='${THEME_STORAGE_KEY}';var s=localStorage.getItem(k);var m=(s==='light'||s==='dark'||s==='system')?s:'system';var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=d?'dark':'light';var e=document.documentElement;e.dataset.theme=r;e.style.colorScheme=r;}catch(e){document.documentElement.dataset.theme='light';}})();`

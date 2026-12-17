/**
 * Blocking theme bootstrap.
 *
 * Runs in <head> before first paint so `data-theme` is on <html> when styles
 * are applied. Only explicit Light / Dark choices are supported; when nothing
 * is stored we default cleanly to Light. Kept as a plain string because it
 * must execute before React hydrates.
 */
export const THEME_STORAGE_KEY = 'pulse-theme'

export const themeInitScript = `(function(){try{var k='${THEME_STORAGE_KEY}';var s=localStorage.getItem(k);var r=s==='dark'?'dark':'light';var e=document.documentElement;e.dataset.theme=r;e.style.colorScheme=r;}catch(e){document.documentElement.dataset.theme='light';}})();`
